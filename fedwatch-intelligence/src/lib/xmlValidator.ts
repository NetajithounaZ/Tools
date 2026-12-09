import type { XmlValidationReport } from '../types/terminal';

/**
 * Validates Blogger XML theme structure, XML well-formedness rules,
 * HTTPS compliance, and absence of private API credentials.
 */
export function validateBloggerXmlTheme(xmlContent: string): XmlValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const hasXmlDecl = xmlContent.trimStart().startsWith('<?xml version="1.0" encoding="UTF-8"');
  const hasBloggerNamespaces =
    xmlContent.includes("xmlns:b='http://www.google.com/2005/gml/b'") &&
    xmlContent.includes("xmlns:data='http://www.google.com/2005/gml/data'") &&
    xmlContent.includes("xmlns:expr='http://www.google.com/2005/gml/expr'");

  const hasSkin = /<b:skin>[\s\S]*<!\[CDATA\[[\s\S]*\]\]>[\s\S]*<\/b:skin>/.test(xmlContent);
  const hasBSection = /<b:section\b[^>]*id=['"][^'"]+['"][^>]*>/.test(xmlContent);
  const hasBWidget = /<b:widget\b[^>]*id=['"]Blog1['"][^>]*type=['"]Blog['"][^>]*>/.test(xmlContent);
  const hasEscapedScriptCdata = /\/\/<!\[CDATA\[[\s\S]*\/\/\]\]>/.test(xmlContent);

  // Strip CDATA sections to verify no unescaped '&' or raw '<' inside XML markup text
  const withoutCdata = xmlContent.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '');
  const unescapedAmpMatches = withoutCdata.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g);
  const noUnescapedAmpersands = !unescapedAmpMatches || unescapedAmpMatches.length === 0;

  if (!noUnescapedAmpersands) {
    errors.push(
      `Found ${unescapedAmpMatches?.length ?? 0} unescaped "&" character(s) outside CDATA blocks.`
    );
  }

  // Check for insecure http:// URLs (excluding standard XML namespace URIs)
  const withoutXmlNs = xmlContent
    .replace(/http:\/\/www\.w3\.org\/1999\/xhtml/g, '')
    .replace(/http:\/\/www\.google\.com\/2005\/gml\/(b|data|expr)/g, '');
  const insecureHttpMatches = withoutXmlNs.match(/http:\/\/[^\s'"<>]+/g);
  const httpsOnly = !insecureHttpMatches || insecureHttpMatches.length === 0;
  if (!httpsOnly) {
    errors.push(`Found non-HTTPS URLs: ${insecureHttpMatches?.slice(0, 3).join(', ')}`);
  }

  // Check for accidentally embedded private keys / secrets
  const secretPattern = /(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z\-_]{35}|api_key\s*[:=]\s*['"][A-Za-z0-9]{12,})/;
  const noPrivateKeys = !secretPattern.test(xmlContent);
  if (!noPrivateKeys) {
    errors.push('Detected potential embedded private API key or secret token.');
  }

  // Verify balanced root <html> and well-formed XML tag nesting outside CDATA/comments
  const withoutComments = withoutCdata.replace(/<!--[\s\S]*?-->/g, '');
  const withoutProcessing = withoutComments
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/<!DOCTYPE[^>]*>/i, '');

  const stack: string[] = [];
  const tagRegex = /<\/?([a-zA-Z0-9:_-]+)(?:\s+[^<>]*?)?\s*(\/?)>/g;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(withoutProcessing)) !== null) {
    const full = match[0];
    const tagName = match[1];
    const selfClosing = match[2] === '/';
    if (full.startsWith('</')) {
      const last = stack.pop();
      if (last !== tagName) {
        errors.push(`XML tag mismatch: expected </${last ?? 'none'}> but found </${tagName}>.`);
        break;
      }
    } else if (!selfClosing) {
      stack.push(tagName);
    }
  }
  if (stack.length > 0 && errors.length === 0) {
    errors.push(`Unclosed XML tags remaining: ${stack.join(', ')}`);
  }

  if (!hasXmlDecl) errors.push('Missing XML 1.0 UTF-8 declaration.');
  if (!hasBloggerNamespaces) errors.push('Missing required Blogger XML namespaces (b, data, expr).');
  if (!hasSkin) errors.push('Missing <b:skin><![CDATA[...]]></b:skin> section.');
  if (!hasBSection) errors.push('Missing required <b:section> layout container.');
  if (!hasBWidget) errors.push('Missing required Blog1 <b:widget type="Blog">.');
  if (!hasEscapedScriptCdata) {
    warnings.push('JavaScript should be wrapped in //<![CDATA[ ... //]]> for strict Blogger XML compatibility.');
  }

  // Browser DOMParser check if running in a browser environment
  let domParserValid = true;
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, 'application/xml');
    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      domParserValid = false;
      errors.push(`DOMParser XML error: ${parseErr.textContent?.slice(0, 180) ?? 'Malformed XML'}`);
    }
  }

  const checks = [
    {
      name: 'XML 1.0 UTF-8 Declaration',
      passed: hasXmlDecl,
      detail: 'Starts with valid <?xml version="1.0" encoding="UTF-8" ?> header',
    },
    {
      name: 'Blogger GML Namespaces',
      passed: hasBloggerNamespaces,
      detail: 'Includes xmlns:b, xmlns:data, and xmlns:expr schemas',
    },
    {
      name: 'Blogger Skin & CDATA CSS',
      passed: hasSkin,
      detail: '<b:skin> wraps all CSS3 inside a CDATA block',
    },
    {
      name: 'Blogger Section & Blog1 Widget',
      passed: hasBSection && hasBWidget,
      detail: 'Contains valid <b:section> and Blog1 <b:widget> required by Blogger Theme Restore',
    },
    {
      name: 'Script CDATA Escaping',
      passed: hasEscapedScriptCdata,
      detail: 'Vanilla JS is safely wrapped in //<![CDATA[ ... //]]>',
    },
    {
      name: 'Strict XML Tag & Entity Balance',
      passed: noUnescapedAmpersands && stack.length === 0 && domParserValid,
      detail: 'All tags balanced and zero unescaped XML entities',
    },
    {
      name: 'HTTPS-Only External Sources',
      passed: httpsOnly,
      detail: 'All external links and feeds strictly use HTTPS',
    },
    {
      name: 'Zero Embedded Private API Keys',
      passed: noPrivateKeys,
      detail: 'No private API keys or secrets present in theme source',
    },
  ];

  const validXml = errors.length === 0 && domParserValid;
  const bloggerCompatible = validXml && hasBloggerNamespaces && hasSkin && hasBSection && hasBWidget;

  return {
    validXml,
    bloggerCompatible,
    httpsOnly,
    noPrivateKeys,
    errors,
    warnings,
    checks,
  };
}
