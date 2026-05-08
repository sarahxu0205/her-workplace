/**
 * DeepSeek AI 服务模块
 * 
 * 功能说明：
 * - 封装 DeepSeek API 调用逻辑
 * - 管理 API Key 配置（localStorage 持久化）
 * - 为各功能模块提供统一的 AI 调用接口
 * - 支持流式输出（SSE）和普通输出
 * 
 * 使用示例：
 * // 配置 API Key
 * AIService.setApiKey('sk-xxx');
 * 
 * // 调用 AI 分析
 * const result = await AIService.analyzeJD(jdText);
 * 
 * // 流式调用
 * await AIService.streamChat(messages, onChunk);
 * 
 * API 文档：https://platform.deepseek.com/api-docs
 */

const AIService = (() => {
    /** DeepSeek API 基础配置 */
    const CONFIG = {
        baseUrl: 'https://api.deepseek.com',
        chatEndpoint: '/v1/chat/completions',
        model: 'deepseek-chat',
        maxTokens: 2048,
        temperature: 0.7,
    };

    /** 存储键名 */
    const STORAGE_KEY = 'her_workplace_deepseek_api_key';

    // ========================================
    // API Key 管理
    // ========================================

    /**
     * 获取已保存的 API Key
     * 
     * @returns {string|null} API Key，未配置返回 null
     */
    function getApiKey() {
        return localStorage.getItem(STORAGE_KEY) || null;
    }

    /**
     * 设置 API Key 并持久化到 localStorage
     * 
     * @param {string} key - DeepSeek API Key（格式：sk-...）
     * @returns {boolean} 是否设置成功
     */
    function setApiKey(key) {
        if (!key || typeof key !== 'string') return false;
        // 基本格式校验
        if (!key.startsWith('sk-')) {
            console.warn('DeepSeek API Key 通常以 sk- 开头');
        }
        localStorage.setItem(STORAGE_KEY, key.trim());
        return true;
    }

    /**
     * 清除已保存的 API Key
     */
    function clearApiKey() {
        localStorage.removeItem(STORAGE_KEY);
    }

    /**
     * 检查 API Key 是否已配置
     * 
     * @returns {boolean} 是否已配置
     */
    function isConfigured() {
        return !!getApiKey();
    }

    // ========================================
    // 核心 API 调用
    // ========================================

    /**
     * 发送聊天请求到 DeepSeek API
     * 
     * @param {Array} messages - 消息数组，格式：[{ role: 'system'|'user'|'assistant', content: string }]
     * @param {object} options - 可选参数
     * @param {number} options.temperature - 温度（0-2），越高越随机
     * @param {number} options.maxTokens - 最大生成 token 数
     * @param {boolean} options.stream - 是否使用流式输出
     * @returns {Promise<string>} AI 回复内容
     */
    async function chat(messages, options = {}) {
        const apiKey = getApiKey();
        if (!apiKey) {
            throw new Error('请先配置 DeepSeek API Key');
        }

        const url = CONFIG.baseUrl + CONFIG.chatEndpoint;
        const body = {
            model: options.model || CONFIG.model,
            messages: messages,
            max_tokens: options.maxTokens || CONFIG.maxTokens,
            temperature: options.temperature !== undefined ? options.temperature : CONFIG.temperature,
            stream: false,
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`,
                },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                if (response.status === 401) {
                    throw new Error('API Key 无效，请检查后重新配置');
                } else if (response.status === 429) {
                    throw new Error('请求过于频繁，请稍后再试');
                } else if (response.status === 402) {
                    throw new Error('API 余额不足，请充值后重试');
                } else {
                    throw new Error(errorData.error?.message || `API 请求失败 (${response.status})`);
                }
            }

            const data = await response.json();
            return data.choices?.[0]?.message?.content || '';
        } catch (error) {
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('网络请求失败，请检查网络连接');
            }
            throw error;
        }
    }

    /**
     * 流式聊天请求（SSE）
     * 
     * @param {Array} messages - 消息数组
     * @param {function} onChunk - 每收到一段文本时的回调 (text: string) => void
     * @param {object} options - 可选参数
     * @returns {Promise<string>} 完整的 AI 回复内容
     */
    async function streamChat(messages, onChunk, options = {}) {
        const apiKey = getApiKey();
        if (!apiKey) {
            throw new Error('请先配置 DeepSeek API Key');
        }

        const url = CONFIG.baseUrl + CONFIG.chatEndpoint;
        const body = {
            model: options.model || CONFIG.model,
            messages: messages,
            max_tokens: options.maxTokens || CONFIG.maxTokens,
            temperature: options.temperature !== undefined ? options.temperature : CONFIG.temperature,
            stream: true,
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`,
                },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error?.message || `API 请求失败 (${response.status})`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullContent = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split('\n');

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed || trimmed === 'data: [DONE]') continue;
                    if (!trimmed.startsWith('data: ')) continue;

                    try {
                        const json = JSON.parse(trimmed.slice(6));
                        const delta = json.choices?.[0]?.delta?.content;
                        if (delta) {
                            fullContent += delta;
                            if (onChunk) onChunk(delta);
                        }
                    } catch (e) {
                        // 忽略解析错误
                    }
                }
            }

            return fullContent;
        } catch (error) {
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('网络请求失败，请检查网络连接');
            }
            throw error;
        }
    }

    // ========================================
    // 业务功能接口
    // ========================================

    /**
     * AI 分析 JD 中的性别偏见，并提供求职者应对建议
     * 
     * @param {string} jdText - JD 文本
     * @returns {Promise<object>} 分析结果
     */
    async function analyzeJD(jdText) {
        const systemPrompt = `你是一个专业的职场权益顾问，帮助求职者（尤其是女性求职者）识别招聘JD中的偏见用语和隐性不公平要求，并提供应对策略。

请分析以下职位描述（JD），从以下维度进行评估：

1. **偏见检测**：识别性别歧视、年龄歧视、婚育歧视、外貌歧视等偏见用语
2. **隐性不公平要求**：识别可能对特定群体不友好的表述（如高强度加班、能喝酒等）
3. **包容性评分**：给出 0-100 的包容性评分
4. **求职者应对建议**：为每个问题提供求职者在面试或沟通时的应对话术

请以 JSON 格式返回结果，格式如下：
{
  "score": 85,
  "level": "良好",
  "summary": "整体评价...",
  "findings": [
    {
      "word": "问题词汇",
      "type": "性别歧视|年龄歧视|婚育歧视|外貌歧视|其他",
      "severity": "high|medium|low",
      "reason": "为什么这是偏见"
    }
  ],
  "jobSeekerAdvice": [
    {
      "issue": "问题点",
      "scenario": "适用场景（面试提问/简历投递前/薪资谈判等）",
      "response": "应对话术",
      "tips": "使用技巧"
    }
  ]
}

注意：
- 只返回 JSON，不要包含其他文字
- severity: high=严重偏见, medium=中度, low=轻微
- 评分标准：100=完全包容，0=严重歧视
- 应对话术要得体、专业、有力量，帮助求职者维护自身权益`;

        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `请分析以下职位描述：\n\n${jdText}` }
        ];

        const result = await chat(messages, { temperature: 0.3 });
        return parseAIResult(result);
    }

    /**
     * AI 优化简历
     * 
     * @param {string} resumeText - 简历文本
     * @returns {Promise<object>} 优化建议
     */
    async function optimizeResume(resumeText) {
        const systemPrompt = `你是一个专业的简历优化顾问，专注于帮助职场女性优化简历，减少性别偏见影响。

请分析以下简历内容，从以下维度进行评估：

1. **偏见风险检测**：识别可能引发隐性偏见的个人信息（婚育状态、年龄、外貌描述等）
2. **表达优化**：识别弱化的表达方式（如"帮忙"、"参与"），建议更主动的表达
3. **性别刻板印象**：识别可能强化性别刻板印象的描述
4. **优化建议**：提供具体的改写建议

请以 JSON 格式返回结果：
{
  "hasHighRisk": true/false,
  "issues": [
    {
      "type": "问题类型",
      "original": "原文内容",
      "severity": "high|medium|low",
      "suggestion": "优化建议"
    }
  ],
  "overallSuggestion": "整体优化建议...",
  "optimizedVersion": "优化后的简历片段示例"
}

注意：只返回 JSON，不要包含其他文字。不要编造用户未提供的具体数字或数据，如需补充数据请使用 [具体数字] 等占位符，让用户自行填写真实数据。`;

        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `请分析以下简历内容：\n\n${resumeText}` }
        ];

        const result = await chat(messages, { temperature: 0.3 });
        return parseAIResult(result);
    }

    /**
     * AI 生成空窗期解释话术
     * 
     * @param {string} gapType - 空窗期类型
     * @param {string} userContext - 用户补充的上下文信息
     * @returns {Promise<object>} 话术建议
     */
    async function generateGapExplanation(gapType, userContext = '') {
        const typeMap = {
            maternity: '生育/育儿',
            family: '家庭照顾',
            health: '健康/休养',
            learning: '学习提升',
        };

        const systemPrompt = `你是一个专业的职业顾问，帮助职场女性优雅地解释职业空窗期。

空窗期类型：${typeMap[gapType] || gapType}
${userContext ? `用户补充信息：${userContext}` : ''}

请生成 3 种不同场景的专业话术建议：
1. 简历上直接说明的版本
2. 面试时口头解释的版本
3. 强调个人成长的积极版本

请以 JSON 格式返回：
{
  "title": "空窗期类型标题",
  "scripts": [
    {
      "scenario": "使用场景",
      "content": "话术内容",
      "tips": "使用技巧"
    }
  ],
  "generalTips": ["通用建议1", "通用建议2"]
}

注意：只返回 JSON，不要包含其他文字。话术要自然、专业、自信。不要编造具体日期，时间相关内容请使用 [起始年月] - [结束年月] 等占位符，让用户自行填写真实时间。`;

        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `请为"${typeMap[gapType] || gapType}"类型的空窗期生成专业解释话术。` }
        ];

        const result = await chat(messages, { temperature: 0.7 });
        return parseAIResult(result);
    }

    /**
     * AI 生成成就表达优化
     * 
     * @param {string} description - 成就描述
     * @param {string} result - 成果
     * @returns {Promise<object>} 优化后的表达
     */
    async function optimizeAchievement(description, result) {
        const systemPrompt = `你是一个专业的简历撰写顾问，帮助用户优化工作成就的表达方式。

请将以下工作成就改写为更专业、更有影响力的表达，避免性别刻板印象。

要求：
- 使用主动动词（主导、推动、实现、优化等）
- 量化成果（数字、百分比、时间等）
- 突出核心能力而非个人特质
- 避免"帮忙"、"协助"等弱化表达

请以 JSON 格式返回：
{
  "original": "原始表达",
  "optimized": [
    {
      "type": "表达风格（如：数据驱动型、能力突出型、影响力型）",
      "content": "优化后的表达",
      "tips": "优化说明"
    }
  ]
}

注意：只返回 JSON，不要包含其他文字。`;

        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `成就描述：${description}\n取得的成果：${result}` }
        ];

        const aiResult = await chat(messages, { temperature: 0.7 });
        return parseAIResult(aiResult);
    }

    /**
     * AI 生成场景应对策略
     * 
     * @param {string} scenarioTitle - 场景标题
     * @param {string} scenarioContext - 场景描述
     * @returns {Promise<object>} 应对策略
     */
    async function generateScenarioResponse(scenarioTitle, scenarioContext) {
        const systemPrompt = `你是一个专业的职场权益顾问，帮助职场女性应对各种性别偏见和不公平场景。

场景：${scenarioTitle}
描述：${scenarioContext}

请生成 3 种不同风格的应对策略：
1. 委婉得体型 - 适合对上级或不太熟悉的场合
2. 自信专业型 - 适合需要明确表达立场的场合
3. 法律意识型 - 适合需要引用法律保护的场合

请以 JSON 格式返回：
{
  "responses": [
    {
      "type": "策略类型",
      "content": "具体话术",
      "tips": "使用技巧和注意事项"
    }
  ],
  "legalNote": "相关法律提示（如有）",
  "extraAdvice": "额外建议"
}

注意：只返回 JSON，不要包含其他文字。话术要自然、得体、有力量。`;

        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `请为以下场景生成应对策略：\n场景：${scenarioTitle}\n描述：${scenarioContext}` }
        ];

        const aiResult = await chat(messages, { temperature: 0.7 });
        return parseAIResult(aiResult);
    }

    // ========================================
    // 工具函数
    // ========================================

    /**
     * 解析 AI 返回的 JSON 结果
     * 
     * @param {string} text - AI 返回的文本
     * @returns {object} 解析后的 JSON 对象
     */
    function parseAIResult(text) {
        // 尝试直接解析
        try {
            return JSON.parse(text);
        } catch (e) {
            // 尝试提取 JSON 块
            const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                try {
                    return JSON.parse(jsonMatch[1].trim());
                } catch (e2) {
                    // 继续尝试
                }
            }

            // 尝试提取花括号内容
            const braceMatch = text.match(/\{[\s\S]*\}/);
            if (braceMatch) {
                try {
                    return JSON.parse(braceMatch[0]);
                } catch (e3) {
                    // 返回原始文本
                }
            }

            // 无法解析，返回原始文本包装
            return {
                raw: text,
                error: false,
                message: 'AI 返回了非结构化内容，已显示原文'
            };
        }
    }

    /**
     * 测试 API Key 是否有效
     * 
     * @returns {Promise<{success: boolean, message: string}>} 测试结果
     */
    async function testConnection() {
        const apiKey = getApiKey();
        if (!apiKey) {
            return { success: false, message: '未配置 API Key' };
        }

        try {
            const messages = [
                { role: 'user', content: '请回复"连接成功"' }
            ];
            const result = await chat(messages, { maxTokens: 20 });
            return { 
                success: true, 
                message: `连接成功！模型回复：${result.substring(0, 50)}` 
            };
        } catch (error) {
            return { 
                success: false, 
                message: `连接失败：${error.message}` 
            };
        }
    }

    // 公开接口
    return {
        getApiKey,
        setApiKey,
        clearApiKey,
        isConfigured,
        chat,
        streamChat,
        analyzeJD,
        optimizeResume,
        generateGapExplanation,
        optimizeAchievement,
        generateScenarioResponse,
        testConnection,
    };
})();
