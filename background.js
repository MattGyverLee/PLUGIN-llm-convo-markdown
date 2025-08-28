// Create a context menu for convenience
chrome.runtime.onInstalled.addListener(() => {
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

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "export-chatgpt-md") return;
  if (!tab?.id) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  chrome.tabs.sendMessage(tab.id, { type: "EXPORT_MD" });
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  chrome.tabs.sendMessage(tab.id, { type: "EXPORT_MD" });
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "export-conversation") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  chrome.tabs.sendMessage(tab.id, { type: "EXPORT_MD" });
});
