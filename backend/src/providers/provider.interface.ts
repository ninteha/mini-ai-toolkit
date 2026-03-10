export interface GenerationProvider {
  generate(prompt: string, parameters?: Record<string, any>): Promise<string>;
}
