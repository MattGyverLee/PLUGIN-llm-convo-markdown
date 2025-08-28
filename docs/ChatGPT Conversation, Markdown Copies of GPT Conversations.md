**You**: convert this into a chromium browser extension:
function h(html) { 
    return html.replace(/&lt;p&gt;/g, '\n\n')
    .replace(/&lt;\/p&gt;/g, '')
    .replace(/&lt;b&gt;/g, '**')
    .replace(/&lt;\/b&gt;/g, '**')
    .replace(/&lt;i&gt;/g, '_')
    .replace(/&lt;\/i&gt;/g, '_')
    .replace(/&lt;code[^&gt;]*&gt;/g, (match) =&gt; { 
        const lm = match.match(/class="[^"]*language-([^"]*)"/); 
        return lm ? '\n```' + lm[1] + '\n' : '
```
'; 
    })
    .replace(/&lt;\/code[^&gt;]*&gt;/g, '```')
    .replace(/&lt;[^&gt;]*&gt;/g, '')
    .replace(//g, '')
    .replace(//g, '')
    .trim(); 
} 

(() =&gt; { 
    const e = document.querySelectorAll(".text-base");
    let t = "";
    for (const s of e) {
        if (s.querySelector(".whitespace-pre-wrap")) {
            t += `**${s.querySelector('img') ? 'You' : 'ChatGPT'}**: ${h(s.querySelector(".whitespace-pre-wrap").innerHTML)}\n\n`;
        }
    }
    const o = document.createElement("a");
    o.download = "Conversation with ChatGPT.md";
    o.href = URL.createObjectURL(new Blob([t]));
    o.style.display = "none";
    document.body.appendChild(o);
    o.click();
})();
```

**ChatGPT**: Here’s a ready-to-load Chromium (Manifest V3)** extension that adds a toolbar button, a keyboard shortcut, and a right-click option to export the current ChatGPT conversation to a Markdown file using your exact HTML→Markdown logic (with a couple of safe fallbacks for changing DOMs).

manifest.json
json`{
  "manifest_version": 3,
  "name": "ChatGPT → Markdown Export",
  "description": "Export the current ChatGPT conversation to a Markdown file.",
  "version": "1.0.0",
  "action": {
    "default_title": "Export ChatGPT conversation as Markdown"
  },
  "permissions": ["activeTab", "scripting", "contextMenus"],
  "host_permissions": [
    "https://chat.openai.com/*",
    "https://chatgpt.com/*"
  ],
  "background": {
    "service_worker": "background.js"
  },
  "commands": {
    "export-conversation": {
      "suggested_key": {
        "default": "Ctrl+Shift+Y",
        "mac": "Command+Shift+Y"
      },
      "description": "Export ChatGPT conversation as Markdown"
    }
  }
}
`

background.js
js`// Create a context menu for convenience
chrome.runtime.onInstalled.addListener(() =&gt; {
  chrome.contextMenus.create({
    id: "export-chatgpt-md",
    title: "Export ChatGPT conversation (Markdown)",
    contexts: ["all"],
    documentUrlPatterns: [
      "https://chat.openai.com/*",
      "https://chatgpt.com/*"
    ]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) =&gt; {
  if (info.menuItemId !== "export-chatgpt-md") return;
  if (!tab?.id) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  chrome.tabs.sendMessage(tab.id, { type: "EXPORT_MD" });
});

chrome.action.onClicked.addListener(async (tab) =&gt; {
  if (!tab?.id) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  chrome.tabs.sendMessage(tab.id, { type: "EXPORT_MD" });
});

chrome.commands.onCommand.addListener(async (command) =&gt; {
  if (command !== "export-conversation") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  chrome.tabs.sendMessage(tab.id, { type: "EXPORT_MD" });
});
`

content.js
js`// Your original HTML → Markdown helper, kept intact but with a few safe extras.
function h(html) {
  return html
    // Normalize &lt;pre&gt;&lt;code class="language-xxx"&gt; to triple backticks with language
    .replace(/&lt;pre&gt;\s*&lt;code[^&gt;]*class="[^"]*language-([^"]*)[^"]*"[^&gt;]*&gt;/gi, (_m, lang) =&gt; `\n\`\`\`${lang}\n`)
    .replace(/&lt;pre&gt;\s*&lt;code[^&gt;]*&gt;/gi, '\n```\n')           // code fences without explicit language
    .replace(/&lt;\/code&gt;\s*&lt;\/pre&gt;/gi, '\n```\n')
    // Inline &lt;code&gt; (not wrapped in &lt;pre&gt;) → single backticks
    .replace(/&lt;(code)(?![^&gt;]*&lt;\/pre&gt;)[^&gt;]*&gt;([\s\S]*?)&lt;\/code&gt;/gi, (_m, _tag, inner) =&gt; '`' + inner + '`')
    // Paragraphs
    .replace(/&lt;p&gt;/gi, '\n\n')
    .replace(/&lt;\/p&gt;/gi, '')
    // Strong/italic
    .replace(/&lt;b&gt;/gi, '**')
    .replace(/&lt;\/b&gt;/gi, '**')
    .replace(/&lt;strong&gt;/gi, '**')
    .replace(/&lt;\/strong&gt;/gi, '**')
    .replace(/&lt;i&gt;/gi, '_')
    .replace(/&lt;\/i&gt;/gi, '_')
    .replace(/&lt;em&gt;/gi, '_')
    .replace(/&lt;\/em&gt;/gi, '_')
    // Legacy &lt;code ...&gt; fallback (kept from your original)
    .replace(/&lt;code[^&gt;]*&gt;/gi, (match) =&gt; {
      const lm = match.match(/class="[^"]*language-([^"]*)"/i);
      return lm ? '\n```' + lm[1] + '\n' : '```';
    })
    .replace(/&lt;\/code[^&gt;]*&gt;/gi, '```')
    // Strip remaining tags
    .replace(/&lt;[^&gt;]*&gt;/g, '')
    // Cleanups
    .replace(//g, '')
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

  // Fallback to your original heuristic: presence of an &lt;img&gt; avatar in the bubble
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

  nodes.forEach((node) =&gt; {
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
  setTimeout(() =&gt; {
    URL.revokeObjectURL(url);
    a.remove();
  }, 0);
}

async function exportConversation() {
  const title = (document.title || 'Conversation with ChatGPT')
    .replace(/[\\/:*?"&lt;&gt;|]/g, '') // filename-safe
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
chrome.runtime.onMessage.addListener((msg) =&gt; {
  if (msg?.type === 'EXPORT_MD') {
    exportConversation();
  }
});

// Optional: expose a quick global for debugging from DevTools
window.__ChatGPT_Export_MD__ = exportConversation;
`

How to install (Chrome / Edge / Brave, etc.)


Create a new folder (e.g., `chatgpt-md-export`).


Save the three files above into that folder:


`manifest.json`


`background.js`


`content.js`




Go to `chrome://extensions/` (or `edge://extensions/`).


Turn on Developer mode** (top right).


Click Load unpacked** and select the `chatgpt-md-export` folder.


Open a ChatGPT chat at `chat.openai.com` or `chatgpt.com`.


Click the extension’s toolbar button, use the context menu, or press Ctrl+Shift+Y** (macOS: ⌘+Shift+Y**) to export.



Notes on durability &amp; deprecations


Manifest V2** is deprecated; this uses Manifest V3** (service worker background).


ChatGPT’s DOM can change. This script tries role-based** selectors first (`[data-message-author-role]`) and falls back to the older `.text-base` + `.whitespace-pre-wrap` pattern you used. If OpenAI ships a redesign, update `getMessageTextNode()` and `getAuthorLabel()` accordingly.


If you want the export to auto-run when the page loads, you can add `"run_at": "document_idle"` in a `content_scripts` block; I kept it user-triggered to avoid surprise downloads.


If you want this packaged as a ZIP or want a TypeScript version with tests, say the word and I’ll ship it.
