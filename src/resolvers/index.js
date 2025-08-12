import Resolver from '@forge/resolver';
import { storage } from '@forge/api';

const resolver = new Resolver();

resolver.define('getMacroData', async (req) => {
  const { localId, config } = req.payload;
  
  // Get stored data if available
  const storedData = await storage.get(`mermaid-${localId}`);
  
  return {
    diagramType: config?.diagramType || storedData?.diagramType || 'graph TD',
    diagramCode: config?.diagramCode || storedData?.diagramCode || 'A[Start] --> B[End]',
    theme: config?.theme || storedData?.theme || 'default'
  };
});

resolver.define('saveDiagram', async (req) => {
  const { localId, diagramType, diagramCode, theme } = req.payload;
  
  await storage.set(`mermaid-${localId}`, {
    diagramType,
    diagramCode,
    theme,
    updatedAt: new Date().toISOString()
  });
  
  return { success: true };
});

export const handler = resolver.getDefinitions();

// Configuration handler for macro setup
export const config = () => {
  return {
    labels: ['Mermaid Diagram']
  };
};
