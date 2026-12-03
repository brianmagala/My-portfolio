import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  CertificateEffect,
  CertificateLightningStyle,
  CertificateOverlayType,
  CertificateScreenTheme,
} from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ParsedCertificatePdfResult {
  rawDataUrl: string;
  pageCount: number;
  currentPage: number;
  isPortrait: boolean;
  detectedTitle: string;
  detectedIssuer: string;
  detectedCredentialId: string;
  detectedIssuedDate: string;
  detectedVerifyUrl: string;
  detectedSummaryNote: string;
  suggestedScreenTheme: CertificateScreenTheme;
  suggestedBorderColor: string;
  suggestedOverlayType: CertificateOverlayType;
  suggestedLightningColor: string;
  suggestedLightningStyle: CertificateLightningStyle;
  suggestedEffects: CertificateEffect[];
}

const ISSUER_MATCHERS: {
  issuer: string;
  keywords: RegExp[];
  lightningColor: string;
}[] = [
  {
    issuer: 'Hack The Box',
    keywords: [/hack\s*the\s*box/i, /\bhtb\b/i, /cpts|cbbh|cdsa|cwee/i],
    lightningColor: '#22C55E',
  },
  {
    issuer: 'PortSwigger',
    keywords: [/portswigger/i, /burp\s*suite/i, /web\s*security\s*academy/i, /\bbsw\b/i],
    lightningColor: '#FFD700',
  },
  {
    issuer: 'TryHackMe',
    keywords: [/try\s*hack\s*me/i, /\bthm\b/i],
    lightningColor: '#22C55E',
  },
  {
    issuer: 'HackVerse',
    keywords: [/hack\s*verse/i],
    lightningColor: '#FFD700',
  },
  {
    issuer: 'OffSec',
    keywords: [/offensive\s*security/i, /\boffsec\b/i, /\boscp\b|\bosep\b|\boswe\b/i],
    lightningColor: '#FFD700',
  },
  {
    issuer: 'CompTIA',
    keywords: [/comptia/i, /security\+|network\+|cysa\+|pentest\+/i],
    lightningColor: '#FFD700',
  },
  {
    issuer: 'Cisco',
    keywords: [/cisco/i, /\bccna\b|\bccnp\b|cyberops/i],
    lightningColor: '#00F0FF',
  },
  {
    issuer: 'ISC2',
    keywords: [/\bisc2\b|\(isc\)²/i, /\bcissp\b|\bsscc?p\b/i],
    lightningColor: '#22C55E',
  },
];

function cleanFilenameTitle(filename: string): string {
  return filename
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function groupPdfTextLines(
  items: Array<{ str?: string; transform?: number[] }>
): string[] {
  const rows: { y: number; parts: { x: number; text: string }[] }[] = [];

  for (const item of items) {
    const text = (item.str || '').trim();
    if (!text) continue;
    const x = Array.isArray(item.transform) ? Number(item.transform[4] || 0) : 0;
    const y = Array.isArray(item.transform) ? Number(item.transform[5] || 0) : 0;

    const existingRow = rows.find((r) => Math.abs(r.y - y) <= 4);
    if (existingRow) {
      existingRow.parts.push({ x, text });
    } else {
      rows.push({ y, parts: [{ x, text }] });
    }
  }

  rows.sort((a, b) => b.y - a.y);

  return rows
    .map((row) =>
      row.parts
        .sort((a, b) => a.x - b.x)
        .map((p) => p.text)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((line) => line.length > 1);
}

function detectIssuer(fullText: string, filename: string): {
  issuer: string;
  lightningColor: string;
} {
  const combined = `${fullText}\n${filename}`;
  for (const matcher of ISSUER_MATCHERS) {
    if (matcher.keywords.some((re) => re.test(combined))) {
      return {
        issuer: matcher.issuer,
        lightningColor: matcher.lightningColor,
      };
    }
  }
  return {
    issuer: 'Verified Issuer',
    lightningColor: '#FFD700',
  };
}

function detectCredentialId(fullText: string): string {
  const labeledMatch = fullText.match(
    /(?:credential\s*id|certificate\s*(?:id|number|no\.?)|verify\s*code|verification\s*id|badge\s*id)\s*[:#-]?\s*([A-Z0-9][A-Z0-9_-]{3,40})/i
  );
  if (labeledMatch?.[1]) {
    return labeledMatch[1].trim().slice(0, 80);
  }

  const prefixedMatch = fullText.match(
    /\b((?:HTB|THM|PS|HV|OS|SEC|CERT)-[A-Z0-9-]{3,36})\b/
  );
  if (prefixedMatch?.[1]) {
    return prefixedMatch[1].trim().slice(0, 80);
  }

  return '';
}

function detectIssuedDate(fullText: string): string {
  const monthDateMatch = fullText.match(
    /\b((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+20\d{2})\b/i
  );
  if (monthDateMatch?.[1]) {
    return monthDateMatch[1].trim().slice(0, 40);
  }

  const monthYearMatch = fullText.match(
    /\b((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+20\d{2})\b/i
  );
  if (monthYearMatch?.[1]) {
    return monthYearMatch[1].trim().slice(0, 40);
  }

  const isoMatch = fullText.match(/\b(20\d{2}[-/](?:0?[1-9]|1[0-2])[-/](?:0?[1-9]|[12]\d|3[01]))\b/);
  if (isoMatch?.[1]) {
    return isoMatch[1].trim().slice(0, 40);
  }

  const yearMatch = fullText.match(/\b(20[1-3]\d)\b/);
  if (yearMatch?.[1]) {
    return `${yearMatch[1]} • Verified`;
  }

  return '';
}

function detectTitle(
  lines: string[],
  metadataTitle: string | undefined,
  filename: string
): string {
  const boilerplateRegex =
    /^(?:certificate(?:\s+of\s+(?:completion|achievement|excellence|participation))?|this\s+is\s+to\s+certify|awarded\s+to|presented\s+to|has\s+successfully\s+completed|signed|instructor|date|credential\s*id|verify\s+at|https?:\/\/)/i;

  const certKeywordRegex =
    /(?:certified|certification|specialist|practitioner|analyst|pentest|penetration|security|soc|academy|engineer|developer|fundamentals|bootcamp|essentials|track|course)/i;

  const prioritized = lines.find(
    (line) =>
      line.length >= 6 &&
      line.length <= 100 &&
      !boilerplateRegex.test(line) &&
      certKeywordRegex.test(line)
  );
  if (prioritized) return prioritized.slice(0, 120);

  if (
    metadataTitle &&
    metadataTitle.trim().length >= 4 &&
    !/^(?:untitled|document|certificate)$/i.test(metadataTitle.trim())
  ) {
    return metadataTitle.trim().slice(0, 120);
  }

  const fallbackLine = lines.find(
    (line) =>
      line.length >= 6 &&
      line.length <= 90 &&
      !boilerplateRegex.test(line) &&
      !/\b20\d{2}\b/.test(line)
  );
  if (fallbackLine) return fallbackLine.slice(0, 120);

  return cleanFilenameTitle(filename) || 'Uploaded PDF Certificate';
}

export async function parseAndRenderCertificatePdf(
  file: File,
  requestedPage = 1
): Promise<ParsedCertificatePdfResult> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pageCount = Math.max(1, pdf.numPages);
  const currentPage = Math.max(1, Math.min(requestedPage, pageCount));
  const page = await pdf.getPage(currentPage);

  const baseViewport = page.getViewport({ scale: 1 });
  const maxBaseDim = Math.max(baseViewport.width, baseViewport.height, 1);
  const targetMaxDim = 1320;
  const scale = Math.min(2.6, Math.max(1.2, targetMaxDim / maxBaseDim));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context for PDF rendering.');
  }

  // Paint crisp white paper backdrop so transparent PDF backgrounds stay clean
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvas,
    canvasContext: ctx,
    viewport,
  }).promise;

  const rawDataUrl = canvas.toDataURL('image/png');

  let lines: string[] = [];
  let verifyUrl = '';
  let metadataTitle: string | undefined;

  try {
    const textContent = await page.getTextContent();
    lines = groupPdfTextLines(
      textContent.items as Array<{ str?: string; transform?: number[] }>
    );
  } catch {
    lines = [];
  }

  try {
    const annotations = await page.getAnnotations();
    for (const ann of annotations) {
      if (typeof ann?.url === 'string' && /^https?:\/\//i.test(ann.url)) {
        verifyUrl = ann.url.trim().slice(0, 300);
        break;
      }
    }
  } catch {
    // Ignore annotation errors
  }

  try {
    const meta = await pdf.getMetadata();
    const info = meta?.info as Record<string, unknown> | undefined;
    if (info && typeof info.Title === 'string') {
      metadataTitle = info.Title;
    }
  } catch {
    // Ignore metadata errors
  }

  const fullText = lines.join('\n');
  if (!verifyUrl) {
    const urlMatch = fullText.match(/https?:\/\/[^\s)]+/i);
    if (urlMatch?.[0]) {
      verifyUrl = urlMatch[0].trim().slice(0, 300);
    }
  }

  const { issuer, lightningColor } = detectIssuer(fullText, file.name);
  const detectedTitle = detectTitle(lines, metadataTitle, file.name);
  const detectedCredentialId = detectCredentialId(fullText);
  const detectedIssuedDate = detectIssuedDate(fullText);

  const isPortrait = viewport.height > viewport.width;
  const detectedSummaryNote =
    lines.length > 0
      ? `Imported from PDF (${file.name}, page ${currentPage}/${pageCount}) issued by ${issuer}.`
      : `Imported from scanned PDF (${file.name}, page ${currentPage}/${pageCount}).`;

  return {
    rawDataUrl,
    pageCount,
    currentPage,
    isPortrait,
    detectedTitle,
    detectedIssuer: issuer === 'Verified Issuer' ? '' : issuer,
    detectedCredentialId,
    detectedIssuedDate,
    detectedVerifyUrl: verifyUrl,
    detectedSummaryNote,
    suggestedScreenTheme: 'matrix-green',
    suggestedBorderColor: '#FACC15',
    suggestedOverlayType: 'lightning',
    suggestedLightningColor: lightningColor,
    suggestedLightningStyle: 'storm-bolts',
    suggestedEffects: [
      'green-scanlines',
      'phosphor-glow',
      'hud-brackets',
      'holo-seal',
      'hover-levitate',
    ],
  };
}
