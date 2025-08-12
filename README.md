# Confluence Mermaid.js Plugin

A Forge app for Confluence that renders interactive Mermaid.js diagrams directly in your pages.

## Features

- ✨ **Interactive Editor**: Click "Edit" to modify diagrams in real-time
- 🎨 **Multiple Themes**: Support for Default, Dark, Forest, and Neutral themes
- 📊 **All Diagram Types**: Flowcharts, Sequence diagrams, Class diagrams, State diagrams, ER diagrams, Gantt charts, Pie charts, Git graphs, and User journeys
- 💾 **Auto-Save**: Diagrams are automatically saved to Forge storage
- 🔄 **Live Preview**: See changes as you type in the editor
- 📱 **Responsive**: Works on desktop and mobile devices

## Supported Diagram Types

- **Flowcharts** (Top-Down and Left-Right)
- **Sequence Diagrams** 
- **Class Diagrams**
- **State Diagrams**
- **Entity Relationship Diagrams**
- **Gantt Charts**
- **Pie Charts**
- **Git Graphs**
- **User Journey Maps**

## Installation & Deployment

### Prerequisites
- Node.js 16+ and npm
- Atlassian Forge CLI installed (`npm install -g @forge/cli`)
- Authenticated with Atlassian (`forge login`)

### Deploy the App
```bash
# Navigate to the plugin directory
cd confluence-mermaid-plugin

# Install dependencies
npm install

# Deploy to Forge
npm run deploy
# or
forge deploy

# Install to your Confluence site
npm run install-local
# or
forge install
```

### Development
```bash
# Start development tunnel for live updates
npm run tunnel
# or
forge tunnel

# View logs
forge logs
```

## Usage

1. In any Confluence page, type `/` to open the macro browser
2. Search for "Mermaid Diagram" and select it
3. The macro will render with a default flowchart
4. Click the "Edit" button to customize your diagram
5. Choose your diagram type and theme
6. Enter your Mermaid syntax in the code editor
7. See the live preview and click "Save" when done

## Example Diagrams

### Simple Flowchart
```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Success]
    B -->|No| D[Try Again]
    D --> B
```

### Sequence Diagram
```mermaid
sequenceDiagram
    participant User
    participant System
    User->>System: Request
    System-->>User: Response
```

### Class Diagram
```mermaid
classDiagram
    class Animal {
        +String name
        +eat()
    }
    class Dog {
        +bark()
    }
    Animal <|-- Dog
```

## Architecture

- **Frontend**: React with Forge UI components
- **Backend**: Forge Resolver functions for data persistence
- **Storage**: Forge storage API for saving diagram configurations
- **Rendering**: Mermaid.js loaded dynamically via CDN

## File Structure

```
src/
├── index.js              # Main entry point and exports
├── frontend/
│   └── index.jsx         # React frontend with Mermaid renderer
└── resolvers/
    └── index.js          # Backend resolvers for data handling
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run lint` to ensure code quality
5. Test locally with `forge tunnel`
6. Submit a pull request

## Troubleshooting

### Diagram not rendering
- Check the Mermaid syntax for errors
- Verify your browser allows loading scripts from CDN
- Check browser console for JavaScript errors

### Macro not appearing
- Ensure the app is deployed: `forge deploy`
- Verify installation: `forge install --list`
- Check if you have appropriate Confluence permissions

### Performance issues
- Large diagrams may take time to render
- Consider simplifying complex diagrams
- Check if Content Security Policy blocks external scripts

## License

MIT License - see LICENSE file for details

## Support

For issues and feature requests, please use the GitHub issues tracker.