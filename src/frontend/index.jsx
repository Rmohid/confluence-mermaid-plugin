import React, { useEffect, useState, useRef } from 'react';
import ForgeReconciler, { 
  Text, 
  Box, 
  Stack, 
  Inline,
  Heading,
  Button,
  TextArea,
  Select,
  Option,
  Spinner,
  SectionMessage,
  useConfig,
  useProductContext
} from '@forge/react';
import { invoke } from '@forge/bridge';

const DIAGRAM_TYPES = [
  { label: 'Flowchart (Top-Down)', value: 'graph TD' },
  { label: 'Flowchart (Left-Right)', value: 'graph LR' },
  { label: 'Sequence Diagram', value: 'sequenceDiagram' },
  { label: 'Class Diagram', value: 'classDiagram' },
  { label: 'State Diagram', value: 'stateDiagram-v2' },
  { label: 'Entity Relationship', value: 'erDiagram' },
  { label: 'Gantt Chart', value: 'gantt' },
  { label: 'Pie Chart', value: 'pie' },
  { label: 'Git Graph', value: 'gitGraph' },
  { label: 'User Journey', value: 'journey' }
];

const THEMES = [
  { label: 'Default', value: 'default' },
  { label: 'Dark', value: 'dark' },
  { label: 'Forest', value: 'forest' },
  { label: 'Neutral', value: 'neutral' }
];

const DEFAULT_DIAGRAMS = {
  'graph TD': `A[Start] --> B{Is it working?}
B -->|Yes| C[Great!]
B -->|No| D[Debug]
D --> B`,
  'graph LR': `A[Start] --> B[Process]
B --> C[Decision]
C --> D[End]`,
  'sequenceDiagram': `Alice->>John: Hello John, how are you?
John-->>Alice: Great!
Alice-)John: See you later!`,
  'classDiagram': `class Animal {
  +String name
  +int age
  +eat()
  +sleep()
}
class Dog {
  +String breed
  +bark()
}
Animal <|-- Dog`,
  'stateDiagram-v2': `[*] --> Still
Still --> [*]
Still --> Moving
Moving --> Still
Moving --> Crash
Crash --> [*]`,
  'erDiagram': `CUSTOMER ||--o{ ORDER : places
ORDER ||--|{ LINE-ITEM : contains
CUSTOMER {
  string name
  string address
}`,
  'gantt': `title A Simple Gantt Diagram
dateFormat YYYY-MM-DD
section Section
A task           :a1, 2024-01-01, 30d
Another task     :after a1, 20d
section Another
Task in Another  :2024-01-12, 12d`,
  'pie': `title Key Metrics
"Downloads" : 306
"Installs" : 142
"Active Users" : 89`,
  'gitGraph': `gitGraph
  commit
  branch develop
  checkout develop
  commit
  checkout main
  merge develop
  commit`,
  'journey': `title My working day
section Go to work
  Make tea: 5: Me
  Go upstairs: 3: Me
  Do work: 1: Me, Cat
section Go home
  Go downstairs: 5: Me
  Sit down: 5: Me`
};

const MermaidRenderer = ({ diagramType, diagramCode, theme }) => {
  const containerRef = useRef(null);
  const [error, setError] = useState(null);
  const [isRendering, setIsRendering] = useState(true);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current) return;
      
      setIsRendering(true);
      setError(null);
      
      try {
        // Load Mermaid.js dynamically
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
        
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });

        // Initialize Mermaid
        window.mermaid.initialize({ 
          startOnLoad: false,
          theme: theme,
          themeVariables: {
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
          }
        });

        // Clear previous content
        containerRef.current.innerHTML = '';
        
        // Create diagram element
        const diagramId = `mermaid-${Date.now()}`;
        const diagramDiv = document.createElement('div');
        diagramDiv.id = diagramId;
        diagramDiv.textContent = diagramType + '\n' + diagramCode;
        containerRef.current.appendChild(diagramDiv);

        // Render the diagram
        await window.mermaid.run({
          querySelector: `#${diagramId}`
        });
        
        setIsRendering(false);
      } catch (err) {
        console.error('Mermaid rendering error:', err);
        setError(err.message || 'Failed to render diagram');
        setIsRendering(false);
      }
    };

    renderDiagram();
  }, [diagramType, diagramCode, theme]);

  if (error) {
    return (
      <SectionMessage appearance="error">
        <Text>Error rendering diagram: {error}</Text>
      </SectionMessage>
    );
  }

  return (
    <Box>
      {isRendering && (
        <Box xcss={{ textAlign: 'center', padding: 'space.400' }}>
          <Spinner size="large" />
        </Box>
      )}
      <Box 
        ref={containerRef}
        xcss={{
          backgroundColor: 'color.background.neutral',
          borderRadius: 'border.radius',
          padding: 'space.400',
          minHeight: '200px',
          display: isRendering ? 'none' : 'block'
        }}
      />
    </Box>
  );
};

const App = () => {
  const config = useConfig();
  const context = useProductContext();
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [diagramType, setDiagramType] = useState('graph TD');
  const [diagramCode, setDiagramCode] = useState('');
  const [theme, setTheme] = useState('default');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await invoke('getMacroData', {
          localId: context?.extension?.localId,
          config: config
        });
        
        setDiagramType(data.diagramType);
        setDiagramCode(data.diagramCode);
        setTheme(data.theme);
        setIsLoading(false);
      } catch (err) {
        console.error('Error loading data:', err);
        setIsLoading(false);
      }
    };

    loadData();
  }, [config, context]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await invoke('saveDiagram', {
        localId: context?.extension?.localId,
        diagramType,
        diagramCode,
        theme
      });
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving diagram:', err);
    }
    setIsSaving(false);
  };

  const handleDiagramTypeChange = (newType) => {
    setDiagramType(newType);
    // If the current code is empty or is a default, switch to the new default
    if (!diagramCode || Object.values(DEFAULT_DIAGRAMS).includes(diagramCode.trim())) {
      setDiagramCode(DEFAULT_DIAGRAMS[newType] || '');
    }
  };

  if (isLoading) {
    return (
      <Box xcss={{ textAlign: 'center', padding: 'space.400' }}>
        <Spinner size="large" />
      </Box>
    );
  }

  if (isEditing) {
    return (
      <Stack space="space.200">
        <Heading as="h3">Edit Mermaid Diagram</Heading>
        
        <Box>
          <Text>Diagram Type</Text>
          <Select
            appearance="default"
            value={diagramType}
            onChange={(e) => handleDiagramTypeChange(e.target.value)}
          >
            {DIAGRAM_TYPES.map(type => (
              <Option key={type.value} value={type.value}>
                {type.label}
              </Option>
            ))}
          </Select>
        </Box>

        <Box>
          <Text>Theme</Text>
          <Select
            appearance="default"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            {THEMES.map(t => (
              <Option key={t.value} value={t.value}>
                {t.label}
              </Option>
            ))}
          </Select>
        </Box>

        <Box>
          <Text>Diagram Code</Text>
          <TextArea
            appearance="default"
            value={diagramCode}
            onChange={(e) => setDiagramCode(e.target.value)}
            placeholder="Enter your Mermaid diagram code here..."
            rows={10}
          />
        </Box>

        <Box>
          <Text>Preview:</Text>
          <MermaidRenderer 
            diagramType={diagramType} 
            diagramCode={diagramCode} 
            theme={theme}
          />
        </Box>

        <Inline space="space.200">
          <Button 
            appearance="primary" 
            onClick={handleSave}
            isLoading={isSaving}
          >
            Save
          </Button>
          <Button 
            appearance="subtle" 
            onClick={() => setIsEditing(false)}
            isDisabled={isSaving}
          >
            Cancel
          </Button>
        </Inline>
      </Stack>
    );
  }

  return (
    <Stack space="space.200">
      <Box xcss={{ position: 'relative' }}>
        <MermaidRenderer 
          diagramType={diagramType} 
          diagramCode={diagramCode} 
          theme={theme}
        />
        <Box xcss={{ position: 'absolute', top: 'space.100', right: 'space.100' }}>
          <Button 
            appearance="subtle" 
            onClick={() => setIsEditing(true)}
            iconBefore="edit"
          >
            Edit
          </Button>
        </Box>
      </Box>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);