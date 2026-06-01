import { describe, it, expect } from 'vitest';
import { parseCsv } from '@/utils/csv';

describe('parseCsv', () => {
  it('should parse simple CSV without quotes', () => {
    const csv = 'name,age\nJohn,25\nJane,30';
    const result = parseCsv(csv);
    expect(result.headers).toEqual(['name', 'age']);
    expect(result.records).toEqual([
      { name: 'John', age: '25' },
      { name: 'Jane', age: '30' }
    ]);
  });

  it('should handle quoted fields with commas', () => {
    const csv = 'name,description\nJohn,"Developer, Senior"\nJane,"Manager, HR"';
    const result = parseCsv(csv);
    expect(result.headers).toEqual(['name', 'description']);
    expect(result.records).toEqual([
      { name: 'John', description: 'Developer, Senior' },
      { name: 'Jane', description: 'Manager, HR' }
    ]);
  });

  it('should handle escaped quotes', () => {
    const csv = 'name,quote\nJohn,"He said ""Hello"""';
    const result = parseCsv(csv);
    expect(result.records[0].quote).toBe('He said "Hello"');
  });

  it('should skip empty rows', () => {
    const csv = 'name,age\nJohn,25\n\nJane,30\n';
    const result = parseCsv(csv);
    expect(result.records).toHaveLength(2);
  });

  it('should handle CRLF line endings', () => {
    const csv = 'name,age\r\nJohn,25\r\nJane,30';
    const result = parseCsv(csv);
    expect(result.records).toHaveLength(2);
  });
});