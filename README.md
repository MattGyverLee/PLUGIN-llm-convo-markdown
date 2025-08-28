# ChatGPT → Markdown Export

A Chrome extension that allows you to export your ChatGPT conversations to clean, formatted Markdown files with a single click or keyboard shortcut.

## Features

- **One-click export**: Export conversations via extension icon, context menu, or keyboard shortcut
- **Clean Markdown output**: Preserves formatting including code blocks, bold/italic text, and proper structure
- **Multi-trigger support**: Works via extension button, right-click context menu, or `Ctrl+Shift+Y` (Windows/Linux) / `Cmd+Shift+Y` (Mac)
- **Smart parsing**: Automatically detects and formats different message types (user vs ChatGPT responses)
- **Filename generation**: Creates descriptive filenames with timestamps for easy organization

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension directory
5. The extension icon should appear in your Chrome toolbar

## Usage

### Method 1: Extension Button
1. Navigate to a ChatGPT conversation at `chat.openai.com` or `chatgpt.com`
2. Click the ChatGPT → Markdown Export icon in your Chrome toolbar
3. The conversation will automatically download as a `.md` file

### Method 2: Context Menu
1. Right-click anywhere on a ChatGPT conversation page
2. Select "Export ChatGPT conversation (Markdown)" from the context menu
3. The conversation will automatically download as a `.md` file

### Method 3: Keyboard Shortcut
1. Press `Ctrl+Shift+Y` (Windows/Linux) or `Cmd+Shift+Y` (Mac) while on a ChatGPT conversation page
2. The conversation will automatically download as a `.md` file

## Output Format

The exported Markdown files follow this structure:

```markdown
**You**: Your question or input here

**ChatGPT**: ChatGPT's response with proper formatting:
- Code blocks are preserved with language syntax highlighting
- **Bold text** and _italic text_ are maintained
- Lists and other formatting elements are converted appropriately

**You**: Follow-up question...

**ChatGPT**: Another response...
```

### Code Block Handling

The extension intelligently handles different code block formats:
- `<pre><code class="language-python">` → ````python` code blocks
- Inline `<code>` → `backtick` formatting
- Preserves language specifications for syntax highlighting

## File Structure

```
PLUGIN-llm-convo-markdown/
├── manifest.json       # Extension configuration and permissions
├── background.js       # Service worker handling user actions
├── content.js          # Content script for parsing and exporting conversations
└── README.md          # This documentation file
```

## Technical Details

### Permissions
- `activeTab`: Access to the currently active ChatGPT tab
- `scripting`: Inject content scripts for conversation parsing
- `contextMenus`: Add right-click export option
- Host permissions for `chat.openai.com` and `chatgpt.com`

### Key Functions

#### Content Script (`content.js`)
- `h(html)`: HTML to Markdown conversion with intelligent parsing
- `getMessageTextNode(container)`: Extracts message content from ChatGPT's DOM structure
- `getAuthorLabel(container)`: Identifies whether a message is from user or ChatGPT
- `collectMessages()`: Aggregates all conversation messages into Markdown format
- `exportConversation()`: Orchestrates the export process and file download

#### Background Script (`background.js`)
- Context menu creation and click handling
- Extension button click handling
- Keyboard shortcut command processing
- Content script injection coordination

### Browser Compatibility

This extension uses Manifest V3 and is compatible with:
- Chrome 88+
- Microsoft Edge 88+
- Other Chromium-based browsers supporting Manifest V3

## Development

### Local Development
1. Make changes to the source files
2. Navigate to `chrome://extensions/`
3. Click the refresh button on the extension card to reload changes
4. Test on ChatGPT conversations

### Debugging
- Use Chrome DevTools on ChatGPT pages to inspect the content script
- Check the extension's service worker logs in `chrome://extensions/` → Details → Inspect views: service worker
- The content script exposes `window.__ChatGPT_Export_MD__()` for manual testing in the browser console

## Troubleshooting

**Export button doesn't work:**
- Ensure you're on a ChatGPT conversation page (`chat.openai.com` or `chatgpt.com`)
- Check that the extension has proper permissions
- Try refreshing the page and clicking again

**Empty or incomplete exports:**
- The page may still be loading - wait for the full conversation to appear
- Some conversation elements might not be detected if ChatGPT updates their DOM structure

**File not downloading:**
- Check your browser's download settings and popup blocker
- Ensure the extension has necessary permissions

## Privacy & Security

This extension:
- Only runs on ChatGPT domains (`chat.openai.com` and `chatgpt.com`)
- Does not collect, store, or transmit any user data
- Processes conversations entirely within your browser
- Does not require any external network connections
- All data remains local to your machine

## Version History

### v1.0.0
- Initial release
- Basic conversation export functionality
- Support for extension button, context menu, and keyboard shortcuts
- HTML to Markdown conversion with code block preservation

## Contributing

This extension is designed to be lightweight and focused. If you encounter issues with ChatGPT's evolving DOM structure or have suggestions for improvements, please:

1. Test the current functionality thoroughly
2. Document any issues with specific examples
3. Consider backward compatibility when proposing changes

## License

This project is provided as-is for educational and personal use. Please respect OpenAI's terms of service when using this extension with ChatGPT.