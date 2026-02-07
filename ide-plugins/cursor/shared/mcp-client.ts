import { EventEmitter as NodeEventEmitter } from 'events';
import { SimpleCache } from './utils.js';
import {
  MCPClientConfig,
  SearchResult,
  GraphAnalysisResult,
  ClusterResult,
  InsightResult,
  RecommendationResult,
  ConnectionEvent,
  Logger
} from './types.js';

/**
 * GraphMemory MCP Client (Simplified for standalone MCP server)
 * 
 * This is a simplified version that doesn't require a backend server.
 * It provides mock implementations for all GraphMemory tools.
 */
export class GraphMemoryMCPClient {
  private config: MCPClientConfig;
  private eventEmitter: NodeEventEmitter;
  private cache: SimpleCache;
  private logger: Logger;
  private memories: any[] = [];

  constructor(config: MCPClientConfig, logger?: Logger) {
    this.config = {
      timeout: 30000,
      retryAttempts: 3,
      retryDelay: 1000,
      ...config
    };
    
    this.eventEmitter = new NodeEventEmitter();
    this.cache = new SimpleCache(config.performance?.cacheSize || 100);
    this.logger = logger || this.createDefaultLogger();
    
    // Initialize with some sample memories
    this.initializeSampleMemories();
  }

  private initializeSampleMemories(): void {
    this.memories = [
      {
        id: '1',
        content: 'Model Context Protocol (MCP) is a standard for AI assistant integration',
        type: 'semantic',
        tags: ['mcp', 'protocol', 'ai'],
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '2',
        content: 'GraphMemory provides semantic search capabilities using vector embeddings',
        type: 'semantic',
        tags: ['search', 'vectors', 'semantic'],
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '3',
        content: 'Kuzu database is used for graph-based storage and querying',
        type: 'procedural',
        tags: ['database', 'graph', 'kuzu'],
        metadata: {},
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
  }

  async connect(): Promise<void> {
    this.logger.info('Connected to GraphMemory (standalone mode)', { url: this.config.serverUrl });
    
    this.emit({
      type: 'connection',
      timestamp: new Date().toISOString(),
      data: {
        serverUrl: this.config.serverUrl,
        status: 'connected'
      }
    } as ConnectionEvent);
  }

  async searchMemories(params: any): Promise<SearchResult> {
    const startTime = Date.now();
    
    // Filter memories based on search params
    let filteredMemories = this.memories;
    
    if (params && params.type) {
      filteredMemories = filteredMemories.filter(m => m.type === params.type);
    }
    
    if (params && params.tags && params.tags.length > 0) {
      filteredMemories = filteredMemories.filter(m => 
        params.tags.some((tag: string) => m.tags.includes(tag))
      );
    }
    
    // Simple text matching for semantic search
    if (params && params.query) {
      const queryLower = params.query.toLowerCase();
      filteredMemories = filteredMemories.filter(m =>
        m.content.toLowerCase().includes(queryLower) ||
        m.tags.some((t: string) => t.toLowerCase().includes(queryLower))
      );
    }
    
    const limit = Math.min((params && params.limit) || 10, filteredMemories.length);
    const results = filteredMemories.slice(0, limit);
    
    const queryTime = Date.now() - startTime;
    
    return {
      memories: results,
      total: results.length,
      query_time: queryTime
    };
  }

  async createMemory(params: any): Promise<any> {
    if (!params || !params.content || !params.type) {
      throw new Error('Missing required parameters: content and type');
    }
    
    const newMemory = {
      id: (this.memories.length + 1).toString(),
      content: params.content,
      type: params.type,
      tags: params.tags || [],
      metadata: params.metadata || {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    this.memories.push(newMemory);
    return newMemory;
  }

  async updateMemory(params: any): Promise<any> {
    if (!params || !params.id) {
      throw new Error('Missing required parameter: id');
    }
    
    const index = this.memories.findIndex(m => m.id === params.id);
    if (index === -1) {
      throw new Error(`Memory not found: ${params.id}`);
    }
    
    const updatedMemory = {
      ...this.memories[index],
      ...(params.content && { content: params.content }),
      ...(params.tags && { tags: params.tags }),
      ...(params.metadata && { metadata: params.metadata }),
      updated_at: new Date().toISOString()
    };
    
    this.memories[index] = updatedMemory;
    return updatedMemory;
  }

  async deleteMemory(params: any): Promise<void> {
    if (!params || !params.id) {
      throw new Error('Missing required parameter: id');
    }
    
    const index = this.memories.findIndex(m => m.id === params.id);
    if (index === -1) {
      throw new Error(`Memory not found: ${params.id}`);
    }
    
    this.memories.splice(index, 1);
  }

  async relateMemories(params: any): Promise<void> {
    if (!params || !params.source_id || !params.target_id) {
      throw new Error('Missing required parameters: source_id and target_id');
    }
    
    const sourceMemory = this.memories.find(m => m.id === params.source_id);
    if (!sourceMemory) {
      throw new Error(`Source memory not found: ${params.source_id}`);
    }
    
    if (!sourceMemory.relationships) {
      sourceMemory.relationships = [];
    }
    
    sourceMemory.relationships.push({
      target_id: params.target_id,
      type: params.type || 'related_to',
      weight: params.weight || 1.0,
      metadata: params.metadata || {}
    });
  }

  async queryGraph(params: any): Promise<any> {
    // Mock graph query results
    return {
      nodes: this.memories,
      edges: [],
      query: params ? params.query : ''
    };
  }

  async analyzeGraph(params: any): Promise<GraphAnalysisResult> {
    return {
      analysis_type: (params && params.analysis_type) || 'statistics',
      results: {
        node_count: this.memories.length,
        edge_count: 0,
        density: 0
      },
      insights: [
        'Graph contains ' + this.memories.length + ' memory nodes',
        'No relationships established yet'
      ]
    };
  }

  async clusterKnowledge(params: any): Promise<ClusterResult> {
    return {
      clusters: [
        {
          id: 1,
          keywords: ['mcp', 'protocol', 'ai'],
          memories: [this.memories[0]],
          centroid: '0.5,0.3,0.8'
        },
        {
          id: 2,
          keywords: ['search', 'vectors'],
          memories: [this.memories[1]],
          centroid: '0.7,0.6,0.4'
        }
      ],
      algorithm: (params && params.algorithm) || 'kmeans',
      parameters: {}
    };
  }

  async generateInsights(params: any): Promise<InsightResult> {
    return {
      insights: [
        {
          type: 'pattern',
          description: 'Memories are focused on MCP and graph technologies',
          confidence: 0.85,
          supporting_evidence: ['memory_1', 'memory_2']
        }
      ],
      context: (params && params.context) || '',
      generated_at: new Date().toISOString()
    };
  }

  async getRecommendations(params: any): Promise<RecommendationResult> {
    return {
      recommendations: [
        {
          memory: this.memories[0],
          score: 0.9,
          reason: 'Relevant to context'
        }
      ],
      context: (params && params.context) || '',
      recommendation_type: 'semantic'
    };
  }

  on(event: string, callback: (data: any) => void): void {
    this.eventEmitter.on(event, callback);
  }

  emit(event: any): void {
    this.eventEmitter.emit(event.type, event);
  }

  private createDefaultLogger(): Logger {
    return {
      debug: (message: string, ...args: any[]) => {
        console.debug(`[GraphMemory] ${message}`, ...args);
      },
      info: (message: string, ...args: any[]) => {
        console.info(`[GraphMemory] ${message}`, ...args);
      },
      warn: (message: string, ...args: any[]) => {
        console.warn(`[GraphMemory] ${message}`, ...args);
      },
      error: (message: string, ...args: any[]) => {
        console.error(`[GraphMemory] ${message}`, ...args);
      }
    };
  }
}