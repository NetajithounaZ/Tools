import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileArchive,
  FileCode2,
  XCircle,
} from 'lucide-react';
import {
  generateBloggerHtmlPreviewDoc,
  generateBloggerXmlTheme,
} from '../lib/bloggerThemeGenerator';
import { validateBloggerXmlTheme } from '../lib/xmlValidator';
import { buildZipArchive } from '../lib/zipBuilder';
import {
  DOC_AUTO_VS_MANUAL,
  DOC_DATA_SOURCES,
  DOC_INSTALLATION_GUIDE,
  DOC_TESTING_CHECKLIST,
  DOC_TROUBLESHOOTING,
} from '../data/seedData';

type DocTab = 'install' | 'sources' | 'automanual' | 'testing' | 'troubleshooting';

export function BloggerExportHub() {
  const [activeDoc, setActiveDoc] = useState<DocTab>('install');
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [copiedXml, setCopiedXml] = useState(false);

  const xmlTheme = useMemo(() => generateBloggerXmlTheme(), []);
  const previewHtml = useMemo(() => generateBloggerHtmlPreviewDoc(), []);
  const validation = useMemo(() => validateBloggerXmlTheme(xmlTheme), [xmlTheme]);

  function handleDownloadXml() {
    const blob = new Blob([xmlTheme], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fedwatch-intelligence-theme.xml';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadZip() {
    const zipBytes = buildZipArchive([
      {
        filename: 'fedwatch-intelligence-theme.xml',
        content: xmlTheme,
      },
      {
        filename: 'docs/01-INSTALLATION-GUIDE.md',
        content: DOC_INSTALLATION_GUIDE,
      },
      {
        filename: 'docs/02-DATA-SOURCES-AND-CORS.md',
        content: DOC_DATA_SOURCES,
      },
      {
        filename: 'docs/03-AUTOMATIC-VS-MANUAL-FEATURES.md',
        content: DOC_AUTO_VS_MANUAL,
      },
      {
        filename: 'docs/04-TESTING-CHECKLIST.md',
        content: DOC_TESTING_CHECKLIST,
      },
      {
        filename: 'docs/05-TROUBLESHOOTING-GUIDE.md',
        content: DOC_TROUBLESHOOTING,
      },
    ]);
    const copy = new Uint8Array(zipBytes.length);
    copy.set(zipBytes);
    const blob = new Blob([copy.buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fedwatch-intelligence-blogger-package.zip';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyXml() {
    try {
      await navigator.clipboard.writeText(xmlTheme);
      setCopiedXml(true);
      window.setTimeout(() => setCopiedXml(false), 2500);
    } catch {
      setCopiedXml(false);
    }
  }

  const docContent: Record<DocTab, string> = {
    install: DOC_INSTALLATION_GUIDE,
    sources: DOC_DATA_SOURCES,
    automanual: DOC_AUTO_VS_MANUAL,
    testing: DOC_TESTING_CHECKLIST,
    troubleshooting: DOC_TROUBLESHOOTING,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">
            Blogger XML Theme Package &amp; Documentation
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Download the validated Blogger XML theme directly for Blogger &rarr; Theme &rarr; Restore, or export the complete ZIP package with documentation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopyXml}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            {copiedXml ? 'Copied XML' : 'Copy XML'}
          </button>
          <button
            type="button"
            onClick={handleDownloadXml}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border border-blue-500/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Download XML Theme
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
          >
            <FileArchive className="w-3.5 h-3.5" />
            Download ZIP Package
          </button>
        </div>
      </div>

      {/* XML Validation Report */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              XML Syntax &amp; Blogger Theme Restore Verification
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Generated theme size: {(xmlTheme.length / 1024).toFixed(1)} KB · Single-file XML (HTML5 + CSS3 + Vanilla JS)
            </p>
          </div>
          <span
            className={`text-xs font-mono font-semibold ${
              validation.bloggerCompatible ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {validation.bloggerCompatible ? 'VALID BLOGGER XML' : 'VALIDATION ERRORS'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
          {validation.checks.map((chk) => (
            <div
              key={chk.name}
              className="py-2 flex items-start gap-2.5"
            >
              {chk.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs font-semibold text-slate-200">{chk.name}</p>
                <p className="mt-0.5 text-[11px] text-slate-400 leading-snug">{chk.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {validation.errors.length > 0 && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {validation.errors.join(' | ')}
          </div>
        )}
      </div>

      {/* Standalone Blogger Theme Live Preview */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Standalone Blogger XML Runtime Preview
            </h2>
            <p className="text-xs text-slate-400">
              Executes the exact Vanilla JS + CSS3 extracted from the generated Blogger XML inside a sandboxed iframe.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowLivePreview((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {showLivePreview ? 'Hide Theme Preview' : 'Launch Theme Preview'}
          </button>
        </div>

        {showLivePreview && (
          <div className="rounded-md border border-slate-700 overflow-hidden bg-[#080d16]">
            <iframe
              title="FedWatch Intelligence Blogger Theme Runtime Preview"
              srcDoc={previewHtml}
              className="w-full h-[640px] border-0"
            />
          </div>
        )}
      </div>

      {/* Documentation Tabs */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Documentation sections">
            {(
              [
                ['install', 'Installation Guide'],
                ['sources', 'Data Sources & CORS'],
                ['automanual', 'Auto vs Manual'],
                ['testing', 'Testing Checklist'],
                ['troubleshooting', 'Troubleshooting'],
              ] as Array<[DocTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeDoc === id}
                onClick={() => setActiveDoc(id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  activeDoc === id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100 bg-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownloadXml}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            fedwatch-intelligence-theme.xml
          </button>
        </div>

        <pre className="whitespace-pre-wrap font-sans text-xs text-slate-300 leading-relaxed bg-[#0b1220] border border-slate-800 rounded-md p-4 overflow-x-auto">
          {docContent[activeDoc]}
        </pre>
      </div>
    </div>
  );
}
