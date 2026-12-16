import JSZip from "jszip";
import type { VideoItem } from "@/types/tracker";
import { cleanModuleName, detectPlatform, extractYouTubeId } from "@/lib/tracker-utils";

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripTags(xml: string): string {
  return decodeXmlEntities(xml.replace(/<[^>]+>/g, ""));
}

function parseSharedStrings(xml: string): string[] {
  const result: string[] = [];
  const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let m: RegExpExecArray | null;
  while ((m = siRegex.exec(xml)) !== null) {
    result.push(stripTags(m[1]));
  }
  return result;
}

function parseRelationships(xml: string): Record<string, string> {
  const rels: Record<string, string> = {};
  const relRegex = /<Relationship\b([^>]+?)\/?>/g;
  let m: RegExpExecArray | null;
  while ((m = relRegex.exec(xml)) !== null) {
    const attrs = m[1];
    const idMatch = attrs.match(/\bId="([^"]+)"/);
    const targetMatch = attrs.match(/\bTarget="([^"]+)"/);
    if (idMatch && targetMatch) {
      rels[idMatch[1]] = decodeXmlEntities(targetMatch[1]);
    }
  }
  return rels;
}

function parseHyperlinks(xml: string, rels: Record<string, string>): Record<string, string> {
  const links: Record<string, string> = {};
  const hlRegex = /<hyperlink\b([^>]+?)\/?>/g;
  let m: RegExpExecArray | null;
  while ((m = hlRegex.exec(xml)) !== null) {
    const attrs = m[1];
    const refMatch = attrs.match(/\bref="([^"]+)"/);
    const ridMatch = attrs.match(/\br:id="([^"]+)"/);
    if (refMatch && ridMatch && rels[ridMatch[1]]) {
      links[refMatch[1]] = rels[ridMatch[1]];
    }
  }
  return links;
}

interface ParsedCell {
  val: string;
  link: string;
}

export async function parseSheetXlsxBuffer(
  buffer: ArrayBuffer,
  durationMap: Record<string, string> = {}
): Promise<VideoItem[]> {
  const zip = await JSZip.loadAsync(buffer);
  const sharedStringsXml = await zip.file("xl/sharedStrings.xml")?.async("text");
  const relsXml = await zip.file("xl/worksheets/_rels/sheet1.xml.rels")?.async("text");
  const sheetXml = await zip.file("xl/worksheets/sheet1.xml")?.async("text");

  if (!sheetXml) {
    throw new Error("Missing sheet1.xml in workbook");
  }

  const sharedStrings = sharedStringsXml ? parseSharedStrings(sharedStringsXml) : [];
  const rels = relsXml ? parseRelationships(relsXml) : {};
  const hyperlinks = parseHyperlinks(sheetXml, rels);

  const items: VideoItem[] = [];
  const seenYtIds = new Set<string>();
  let currentModule = "Basics & Complexity";
  let currentSubtopic = "Time and Space Complexity";

  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRegex.exec(sheetXml)) !== null) {
    const rowBody = rowMatch[1];
    const cells: Record<string, ParsedCell> = {};

    const cellRegex = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;
    let cellMatch: RegExpExecArray | null;
    while ((cellMatch = cellRegex.exec(rowBody)) !== null) {
      const attrs = cellMatch[1];
      const body = cellMatch[2];
      const refMatch = attrs.match(/\br="([A-Z]+\d+)"/);
      if (!refMatch) continue;
      const ref = refMatch[1];
      const col = ref.replace(/\d+$/, "");
      const typeMatch = attrs.match(/\bt="([^"]+)"/);
      const cellType = typeMatch ? typeMatch[1] : "";

      let val = "";
      if (cellType === "s") {
        const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
        if (vMatch) val = sharedStrings[parseInt(vMatch[1], 10)] || "";
      } else if (cellType === "inlineStr") {
        const isMatch = body.match(/<is>([\s\S]*?)<\/is>/);
        if (isMatch) val = stripTags(isMatch[1]);
      } else {
        const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
        if (vMatch) val = decodeXmlEntities(vMatch[1]);
      }

      val = val.trim();
      const link = (hyperlinks[ref] || "").trim();
      if (val || link) {
        cells[col] = { val, link };
      }
    }

    if (Object.keys(cells).length === 0) continue;

    const colA = cells.A?.val || "";
    const colB = cells.B?.val || "";
    const colCVal = cells.C?.val || "";
    const colCLink = cells.C?.link || "";
    const colDVal = cells.D?.val || "";
    const colDLink = cells.D?.link || "";
    const colELink = cells.E?.link || "";

    if (!colA && colB && !colDLink && !colELink) {
      if (/^\d+\.\d+\s+/.test(colB)) {
        currentSubtopic = colB.replace(/^\d+\.\d+\s+/, "").trim();
      } else if (/^\d+\.\s+/.test(colB)) {
        const rawMod = colB.replace(/^\d+\.\s+/, "").trim();
        currentModule = cleanModuleName(rawMod);
        currentSubtopic = currentModule;
      }
      continue;
    }

    if (
      ["pending", "done", "completed", "revision"].includes(colA.toLowerCase()) ||
      colDLink ||
      colCLink
    ) {
      const ytId = extractYouTubeId(colDLink || colDVal);
      if (!ytId) continue;

      const problemUrl = colCLink && !colCLink.includes("youtu") ? colCLink : "";
      const articleUrl = colELink || "";
      const title = colB || colCVal || `DSA Lesson ${items.length + 1}`;
      seenYtIds.add(ytId);

      items.push({
        part: items.length + 1,
        id: ytId,
        videoId: ytId,
        title,
        topic: currentModule,
        subtopic: currentSubtopic,
        duration: durationMap[ytId] || "",
        problemUrl,
        platform: problemUrl ? detectPlatform(problemUrl) : "Concept",
        articleUrl,
      });
    }
  }

  if (!seenYtIds.has("OtYEY2htIjM")) {
    items.unshift({
      part: 1,
      id: "OtYEY2htIjM",
      videoId: "OtYEY2htIjM",
      title: "Data Structures & Algorithms Using Python - Intro",
      topic: "Basics & Complexity",
      subtopic: "Course Overview",
      duration: durationMap["OtYEY2htIjM"] || "0:56",
      problemUrl: "",
      platform: "Concept",
      articleUrl: "https://www.codeanddebug.in/course/master-dsa-with-leetcode",
    });
  }

  const idCounts: Record<string, number> = {};
  return items.map((item, idx) => {
    const vid = item.videoId || item.id;
    idCounts[vid] = (idCounts[vid] || 0) + 1;
    const uniqueId = idCounts[vid] > 1 ? `${vid}_p${idCounts[vid]}` : vid;
    return {
      ...item,
      part: idx + 1,
      id: uniqueId,
      videoId: vid,
    };
  });
}
