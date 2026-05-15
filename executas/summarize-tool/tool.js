#!/usr/bin/env node
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

let buffer = '';

rl.on('line', (line) => {
  try {
    const request = JSON.parse(line);
    const response = handleRequest(request);
    if (response) {
      console.log(JSON.stringify(response));
    }
  } catch (e) {
    console.log(JSON.stringify({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error' }
    }));
  }
});

function handleRequest(request) {
  const { jsonrpc, id, method, params } = request;

  if (method === 'describe') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        id: 'summarize-notes',
        name: 'Summarize Notes',
        description: 'Rule-based summarization of note list',
        inputSchema: {
          type: 'object',
          properties: {
            notes: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of note content strings'
            }
          },
          required: ['notes']
        }
      }
    };
  }

  if (method === 'invoke') {
    const notes = params?.notes;

    if (!notes || !Array.isArray(notes)) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: "Invalid Request: missing 'notes' parameter" }
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      result: { summary: summarize(notes) }
    };
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: 'Method not found' }
  };
}

function summarize(notes) {
  if (notes.length === 0) {
    return '暂无笔记，请先添加内容。';
  }

  const categories = { 开发: 0, 协作: 0, 内容: 0, 其他: 0 };
  const categoryKeywords = {
    开发: ['bug', 'fix', '修', '代码', 'deploy', '接口', 'api', 'API', '代码', '开发'],
    协作: ['沟通', '会议', 'follow up', '客户', '设计', '对齐', '需求', '讨论'],
    内容: ['workshop', '文档', '提纲', '想法', '写', '准备', '内容']
  };

  for (const note of notes) {
    let matched = false;
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(kw => note.includes(kw))) {
        categories[category]++;
        matched = true;
        break;
      }
    }
    if (!matched) {
      categories['其他']++;
    }
  }

  const parts = [];
  for (const [category, count] of Object.entries(categories)) {
    if (count > 0) {
      parts.push(`${category}（${count}条）`);
    }
  }

  if (notes.length === 1) {
    return `当前共有 1 条待处理事项：${notes[0].substring(0, 20)}${notes[0].length > 20 ? '...' : ''}`;
  }

  return `当前共有 ${notes.length} 条待处理事项，主要集中在${parts.join('、')}。`;
}