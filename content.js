// Your original HTML → Markdown helper, kept intact but with a few safe extras.
function h(html) {
  return html
    // Normalize <pre><code class="language-xxx"> to triple backticks with language
    .replace(/<pre>\s*<code[^>]*class="[^"]*language-([^"]*)[^"]*"[^>]*>/gi, (_m, lang) => `\n\`\`\`${lang}\n`)
    .replace(/<pre>\s*<code[^>]*>/gi, '\n```\n')           // code fences without explicit language
    .replace(/<\/code>\s*<\/pre>/gi, '\n```\n')
    // Inline <code> (not wrapped in <pre>) → single backticks
    .replace(/<(code)(?![^>]*<\/pre>)[^>]*>([\s\S]*?)<\/code>/gi, (_m, _tag, inner) => '`' + inner + '`')
    // Paragraphs
    .replace(/<p>/gi, '\n\n')
    .replace(/<\/p>/gi, '')
    // Strong/italic
    .replace(/<b>/gi, '**')
    .replace(/<\/b>/gi, '**')
    .replace(/<strong>/gi, '**')
    .replace(/<\/strong>/gi, '**')
    .replace(/<i>/gi, '_')
    .replace(/<\/i>/gi, '_')
    .replace(/<em>/gi, '_')
    .replace(/<\/em>/gi, '_')
    // Legacy <code ...> fallback (kept from your original)
    .replace(/<code[^>]*>/gi, (match) => {
      const lm = match.match(/class="[^"]*language-([^"]*)"/i);
      return lm ? '\n```' + lm[1] + '\n' : '```';
    })
    .replace(/<\/code[^>]*>/gi, '```')
    // Strip remaining tags
    .replace(/<[^>]*>/g, '')
    // Cleanups
    .replace(/Copy code/g, '')
    .replace(/This content may violate our content policy\. If you believe this to be in error, please submit your feedback — your input will aid our research in this area\./g, '')
    .trim();
}

// Pulls the best-guess message text node within a ChatGPT message bubble.
function getMessageTextNode(container) {
  // Common ChatGPT content containers over time:
  // - ".whitespace-pre-wrap"
  // - ".markdown"
  // - role-based sections with rich content
  return (
    container.querySelector('.whitespace-pre-wrap') ||
    container.querySelector('.markdown') ||
    container
  );
}

// Attempts to identify author in a resilient way.
function getAuthorLabel(container) {
  // Preferred: role attribute if present (user/assistant/system)
  const role = container.getAttribute?.('data-message-author-role');
  if (role) {
    if (role.toLowerCase() === 'user') return 'You';
    if (role.toLowerCase() === 'assistant') return 'ChatGPT';
    return role.charAt(0).toUpperCase() + role.slice(1);
  }

  // Fallback to your original heuristic: presence of an <img> avatar in the bubble
  if (container.querySelector('img')) return 'You';
  return 'ChatGPT';
}

function collectMessages() {
  const pieces = [];

  // Prefer stable role-based containers if available
  let nodes = document.querySelectorAll('[data-message-author-role]');
  if (!nodes || nodes.length === 0) {
    // Fallback to older class names (brittle but useful)
    nodes = document.querySelectorAll('.text-base');
  }

  nodes.forEach((node) => {
    const contentNode = getMessageTextNode(node);
    if (!contentNode) return;

    // Avoid empty / loading nodes
    const rawHTML = contentNode.innerHTML?.trim();
    if (!rawHTML) return;

    const author = getAuthorLabel(node);
    const md = h(rawHTML);
    if (md) {
      pieces.push(`**${author}**: ${md}`);
    }
  });

  return pieces.join('\n\n') + '\n';
}

function triggerDownload(filename, text) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = filename;
  a.href = url;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 0);
}

async function exportConversation() {
  const title = (document.title || 'Conversation with ChatGPT')
    .replace(/[\\/:*?"<>|]/g, '') // filename-safe
    .trim();

  const md = collectMessages();
  if (!md || !md.trim()) {
    alert('No conversation content found on this page.');
    return;
  }
  const stamp = new Date().toISOString().replace(/[:]/g, '-');
  triggerDownload(`${title} - ${stamp}.md`, md);
}

// Listen for background trigger
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'EXPORT_MD') {
    exportConversation();
  }
});

// Optional: expose a quick global for debugging from DevTools
window.__ChatGPT_Export_MD__ = exportConversation;
