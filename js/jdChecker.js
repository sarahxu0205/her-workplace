/**
 * JD 职场偏见应对工具
 * 
 * 功能说明：
 * - 检测职位描述中的偏见用语和隐性不公平要求
 * - 计算包容性评分
 * - 为求职者提供应对策略和话术
 * 
 * 使用示例：
 * const result = analyzeJD(jdText);
 * // 返回: { score: 75, findings: [...], jobSeekerAdvice: [...] }
 */

// 求职者应对话术库
const jobSeekerAdviceLibrary = {
    // 性别歧视类
    '性别歧视': [
        {
            scenario: '面试时被问及',
            response: '我注意到JD中提到了性别相关的要求，请问这个岗位对性别有什么特殊要求吗？我相信我的专业能力能够胜任这份工作。',
            tips: '用提问的方式引导对方思考，同时展示自信'
        },
        {
            scenario: '投递简历前',
            response: '如果JD中存在明显的性别歧视条款，建议在投递前先了解公司文化，或通过脉脉等平台查看员工评价。',
            tips: '提前做好背景调查，避免浪费时间'
        }
    ],
    // 年龄歧视类
    '年龄歧视': [
        {
            scenario: '面试时应对',
            response: '虽然JD提到了年龄要求，但我相信经验和能力比年龄更重要。我在XX领域积累了XX年经验，能够为团队带来独特的价值。',
            tips: '强调经验和成熟度是优势而非劣势'
        },
        {
            scenario: '简历投递前',
            response: '可以在简历中突出成果和能力，弱化年龄信息。用"XX年经验"替代具体的毕业年份。',
            tips: '让HR先看到你的能力，再了解其他信息'
        }
    ],
    // 婚育歧视类
    '婚育歧视': [
        {
            scenario: '面试时被问及',
            response: '关于个人婚育状态，这是我的隐私。我更愿意讨论我的专业能力如何能为团队创造价值。请问这个岗位的核心职责是什么？',
            tips: '礼貌但坚定地维护边界，将话题引回专业领域'
        },
        {
            scenario: '被追问时',
            response: '我理解您可能关心的是工作稳定性。我可以明确地说，我对这份工作有长期的承诺，我的职业规划与这个岗位非常匹配。',
            tips: '理解对方顾虑的同时，展示职业规划'
        }
    ],
    // 外貌歧视类
    '外貌歧视': [
        {
            scenario: '面试时应对',
            response: '我注意到岗位要求中提到了形象气质，请问这与具体的工作职责有什么关联呢？我想更好地了解岗位需求。',
            tips: '用好奇而非质疑的语气，引导对方解释'
        }
    ],
    // 加班/强度类
    '加班': [
        {
            scenario: '面试时询问',
            response: 'JD中提到能适应高强度工作，请问具体的工作节奏是怎样的？团队通常是如何安排工作和休息的？',
            tips: '了解真实情况，评估是否适合自己'
        },
        {
            scenario: '薪资谈判时',
            response: '如果工作强度较大，我希望能了解加班补偿机制，这样我们可以达成一个双方都满意的合作方案。',
            tips: '将高强度转化为谈判筹码'
        }
    ],
    // 通用应对
    '通用': [
        {
            scenario: '发现偏见时',
            response: '保持冷静和专业，不要急于反驳。可以先记录下来，在合适的时机以提问的方式了解原因。',
            tips: '情绪稳定是应对偏见的第一步'
        },
        {
            scenario: '决定是否投递',
            response: '如果JD中存在多处偏见条款，可能反映了公司文化问题。建议通过脉脉等平台了解公司真实情况后再决定。',
            tips: '偏见多的公司可能不是理想的选择'
        }
    ]
};

/**
 * 根据偏见类型获取求职者应对建议
 * 
 * @param {string} type - 偏见类型
 * @param {string} word - 问题词汇
 * @returns {array} 应对建议列表
 */
function getJobSeekerAdvice(type, word) {
    // 根据词汇匹配偏见类型
    let adviceType = '通用';
    
    if (type === 'phrase') {
        if (word.includes('男') || word.includes('女') || word.includes('性别')) {
            adviceType = '性别歧视';
        } else if (word.includes('年龄') || word.includes('岁') || word.includes('35')) {
            adviceType = '年龄歧视';
        } else if (word.includes('婚') || word.includes('育') || word.includes('孕') || word.includes('孩子')) {
            adviceType = '婚育歧视';
        } else if (word.includes('形象') || word.includes('气质') || word.includes('外貌')) {
            adviceType = '外貌歧视';
        } else if (word.includes('加班') || word.includes('高强度') || word.includes('压力')) {
            adviceType = '加班';
        }
    } else if (type === 'masculine' || type === 'feminine') {
        adviceType = '性别歧视';
    }
    
    const adviceList = jobSeekerAdviceLibrary[adviceType] || jobSeekerAdviceLibrary['通用'];
    return adviceList.map(advice => ({
        issue: word,
        ...advice
    }));
}

/**
 * 分析 JD 文本中的偏见用语
 * 
 * @param {string} text - JD 文本
 * @returns {object} 分析结果
 */
function analyzeJD(text) {
    if (!text || text.trim().length === 0) {
        return {
            score: 0,
            findings: [],
            suggestions: [],
            error: '请输入职位描述内容'
        };
    }

    const findings = [];
    let totalPenalty = 0;
    const textLower = text.toLowerCase();

    // 1. 检测偏男性化词汇
    genderBiasLexicon.masculine.forEach(item => {
        const regex = new RegExp(item.word, 'gi');
        const matches = text.match(regex);
        if (matches) {
            const penalty = item.weight * 5;
            totalPenalty += penalty;
            findings.push({
                type: 'masculine',
                word: item.word,
                cn: item.cn,
                weight: item.weight,
                count: matches.length,
                severity: item.weight >= 3 ? 'high' : item.weight >= 2 ? 'medium' : 'low',
                message: `发现偏男性化词汇「${item.word}」(${item.cn})`,
                suggestion: getNeutralAlternatives(item.word)
            });
        }
    });

    // 2. 检测偏女性化词汇
    genderBiasLexicon.feminine.forEach(item => {
        const regex = new RegExp(item.word, 'gi');
        const matches = text.match(regex);
        if (matches) {
            const penalty = item.weight * 3;
            totalPenalty += penalty;
            findings.push({
                type: 'feminine',
                word: item.word,
                cn: item.cn,
                weight: item.weight,
                count: matches.length,
                severity: item.weight >= 3 ? 'high' : item.weight >= 2 ? 'medium' : 'low',
                message: `发现偏女性化词汇「${item.word}」(${item.cn})`,
                suggestion: getNeutralAlternatives(item.word)
            });
        }
    });

    // 3. 检测隐性偏见短语
    genderBiasLexicon.biasedPhrases.forEach(item => {
        if (text.includes(item.phrase)) {
            const penalty = item.severity === 'high' ? 15 : item.severity === 'medium' ? 10 : 5;
            totalPenalty += penalty;
            findings.push({
                type: 'phrase',
                word: item.phrase,
                severity: item.severity,
                biasType: item.type,
                message: `发现${item.type === 'direct' ? '直接' : '隐性'}偏见表述「${item.phrase}」`,
                suggestion: item.suggestion
            });
        }
    });

    // 4. 计算JD友好度评分（满分100）
    const score = Math.max(0, Math.min(100, 100 - totalPenalty));

    // 5. 生成求职者应对建议
    const suggestions = generateSuggestions(findings, score);

    return {
        score,
        findings,
        suggestions,
        summary: getScoreSummary(score)
    };
}

/**
 * 生成求职者应对建议
 * 
 * @param {array} findings - 发现的问题
 * @param {number} score - 评分
 * @returns {array} 应对建议列表
 */
function generateJobSeekerAdvice(findings, score) {
    const adviceList = [];
    const processedTypes = new Set();

    findings.forEach(finding => {
        const advice = getJobSeekerAdvice(finding.type, finding.word);
        advice.forEach(item => {
            const key = `${item.issue}-${item.scenario}`;
            if (!processedTypes.has(key)) {
                processedTypes.add(key);
                adviceList.push(item);
            }
        });
    });

    // 添加通用建议
    if (score < 80) {
        adviceList.push({
            issue: '综合建议',
            scenario: '投递前评估',
            response: '这份JD存在多处偏见条款，建议在投递前通过脉脉等平台了解公司的真实工作环境和文化，评估是否值得投递。',
            tips: '了解公司文化比盲目投递更重要'
        });
    }

    return adviceList;
}

/**
 * 获取中性替代词（保留用于参考）
 * 
 * @param {string} word - 原词汇
 * @returns {array} 替代词列表
 */
function getNeutralAlternatives(word) {
    const alternatives = genderBiasLexicon.neutralAlternatives[word];
    if (alternatives) {
        return alternatives;
    }
    return ['建议使用更中性的表达'];
}

/**
 * 生成优化建议（已废弃，保留兼容）
 * 
 * @param {array} findings - 发现的问题
 * @param {number} score - 评分
 * @returns {array} 建议列表
 */
function generateSuggestions(findings, score) {
    return generateJobSeekerAdvice(findings, score);
}

/**
 * 获取评分解读
 * 
 * @param {number} score - 评分
 * @returns {object} 评分解读
 */
function getScoreSummary(score) {
    if (score >= 90) {
        return {
            level: 'excellent',
            color: '#48bb78',
            title: '友好',
            description: '这份JD比较友好，可以放心投递。'
        };
    } else if (score >= 70) {
        return {
            level: 'good',
            color: '#4299e1',
            title: '基本友好',
            description: '这份JD整体友好，但有些条款需要留意，投递前可了解一下公司文化。'
        };
    } else if (score >= 50) {
        return {
            level: 'fair',
            color: '#ed8936',
            title: '需谨慎',
            description: '这份JD存在一些偏见条款，建议投递前通过脉脉了解公司真实情况。'
        };
    } else {
        return {
            level: 'poor',
            color: '#f56565',
            title: '建议慎重',
            description: '这份JD存在明显偏见，建议谨慎考虑是否投递，或做好心理准备。'
        };
    }
}

/**
 * 渲染检测结果到页面
 * 
 * @param {object} result - 检测结果
 */
function renderJDResult(result) {
    const resultArea = document.getElementById('jd-result');
    const scoreCircle = document.getElementById('inclusivity-score');
    const scoreNumber = scoreCircle.querySelector('.score-number');
    const interpretation = document.getElementById('score-interpretation');
    const findingsArea = document.getElementById('bias-findings');
    const suggestionsArea = document.getElementById('rewrite-suggestions');

    // 显示结果区域
    resultArea.style.display = 'block';

    // 更新评分
    scoreNumber.textContent = result.score;
    scoreCircle.style.background = `linear-gradient(135deg, ${result.summary.color} 0%, ${adjustColor(result.summary.color, 30)} 100%)`;

    // 更新解读
    interpretation.innerHTML = `
        <h4 style="color: ${result.summary.color}; margin-bottom: 0.5rem;">${result.summary.title}</h4>
        <p style="margin: 0; color: var(--on-surface-variant);">${result.summary.description}</p>
    `;

    // 渲染发现的问题
    if (result.findings.length === 0) {
        findingsArea.innerHTML = '<p style="color: var(--success);">✅ 未发现明显的偏见问题，这份JD比较友好</p>';
    } else {
        findingsArea.innerHTML = result.findings.map(finding => `
            <div class="bias-item ${finding.severity}">
                <div style="flex: 1;">
                    <span class="bias-word">${finding.word}</span>
                    ${finding.cn ? `<span style="color: var(--on-surface-muted); margin-left: 0.5rem;">(${finding.cn})</span>` : ''}
                    <span class="bias-type">${finding.severity === 'high' ? '高风险' : finding.severity === 'medium' ? '中风险' : '低风险'}</span>
                    <p style="margin: 0.5rem 0 0 0; color: var(--on-surface-variant); font-size: 0.875rem;">
                        ${finding.message}
                    </p>
                </div>
            </div>
        `).join('');
    }

    // 渲染求职者应对建议
    const advice = result.suggestions;
    if (advice.length === 0) {
        suggestionsArea.innerHTML = '<p style="color: var(--success);">✅ 这份JD比较友好，可以放心投递</p>';
    } else {
        suggestionsArea.innerHTML = advice.map(item => `
            <div class="response-option">
                <h5>📌 ${item.issue} <span style="color: var(--on-surface-muted); font-weight: normal;">| ${item.scenario}</span></h5>
                <p style="margin: 0.5rem 0;">"${item.response}"</p>
                <p class="tips">💡 ${item.tips}</p>
            </div>
        `).join('');
    }

    // 滚动到结果区域
    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 调整颜色亮度
 * 
 * @param {string} color - 原颜色
 * @param {number} amount - 调整量
 * @returns {string} 调整后的颜色
 */
function adjustColor(color, amount) {
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const r = Math.min(255, ((num >> 16) & 0xff) + amount);
    const g = Math.min(255, ((num >> 8) & 0xff) + amount);
    const b = Math.min(255, (num & 0xff) + amount);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// 初始化 JD 检测器事件
document.addEventListener('DOMContentLoaded', function() {
    const analyzeBtn = document.getElementById('jd-analyze-btn');
    const clearBtn = document.getElementById('jd-clear-btn');
    const sampleBtn = document.getElementById('jd-sample-btn');
    const jdInput = document.getElementById('jd-input');

    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', async function() {
            const text = jdInput.value;
            if (!text.trim()) return;

            // 检查是否使用 AI 模式
            if (window.isAIMode && AIService.isConfigured()) {
                // 显示 loading
                const resultArea = document.getElementById('jd-result');
                const findingsArea = document.getElementById('bias-findings');
                const suggestionsArea = document.getElementById('rewrite-suggestions');
                resultArea.style.display = 'block';
                findingsArea.innerHTML = '<div class="loading-indicator"><div class="loading-spinner"></div><span>AI 正在分析中...</span></div>';
                suggestionsArea.innerHTML = '';

                try {
                    const aiResult = await AIService.analyzeJD(text);
                    renderJDAIResult(aiResult);
                } catch (error) {
                    findingsArea.innerHTML = `<p style="color: var(--danger);">❌ AI 分析失败：${error.message}</p>`;
                    suggestionsArea.innerHTML = '<p style="color: var(--on-surface-muted);">请检查 API Key 配置后重试，或切换到规则模式。</p>';
                }
            } else {
                // 规则模式
                const result = analyzeJD(text);
                renderJDResult(result);
            }
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            jdInput.value = '';
            document.getElementById('jd-result').style.display = 'none';
        });
    }

    if (sampleBtn) {
        sampleBtn.addEventListener('click', function() {
            jdInput.value = sampleJD;
        });
    }
});

/**
 * 渲染 AI 分析结果到页面
 * 
 * @param {object} data - AI 返回的分析数据
 */
function renderJDAIResult(data) {
    const resultArea = document.getElementById('jd-result');
    const scoreCircle = document.getElementById('inclusivity-score');
    const scoreNumber = scoreCircle.querySelector('.score-number');
    const interpretation = document.getElementById('score-interpretation');
    const findingsArea = document.getElementById('bias-findings');
    const suggestionsArea = document.getElementById('rewrite-suggestions');

    resultArea.style.display = 'block';

    const score = data.score || 0;
    const level = data.level || '未知';
    const summary = data.summary || '';

    // 评分颜色映射
    const colorMap = {
        '友好': '#10b981',
        '基本友好': '#3b82f6',
        '需谨慎': '#f59e0b',
        '建议慎重': '#ef4444',
    };
    const color = colorMap[level] || '#3b82f6';

    // 更新评分
    scoreNumber.textContent = score;
    scoreCircle.style.background = `linear-gradient(135deg, ${color} 0%, ${adjustColor(color, 30)} 100%)`;

    // 更新解读
    interpretation.innerHTML = `
        <span class="ai-badge">🤖 AI 分析</span>
        <h4 style="color: ${color}; margin-bottom: 0.5rem;">${level}</h4>
        <p style="margin: 0; color: var(--on-surface-variant);">${summary}</p>
    `;

    // 渲染发现的问题
    const findings = data.findings || [];
    if (findings.length === 0) {
        findingsArea.innerHTML = '<p style="color: var(--success);">✅ 未发现明显的偏见问题，这份JD比较友好</p>';
    } else {
        findingsArea.innerHTML = findings.map(f => `
            <div class="bias-item ${f.severity}">
                <div style="flex: 1;">
                    <span class="bias-word">${f.word}</span>
                    <span class="bias-type">${f.severity === 'high' ? '高风险' : f.severity === 'medium' ? '中风险' : '低风险'}</span>
                    <p style="margin: 0.5rem 0 0 0; color: var(--on-surface-variant); font-size: 0.875rem;">
                        ${f.reason || ''}
                    </p>
                </div>
            </div>
        `).join('');
    }

    // 渲染求职者应对建议
    const advice = data.jobSeekerAdvice || [];
    if (advice.length === 0) {
        suggestionsArea.innerHTML = '<p style="color: var(--success);">✅ 这份JD比较友好，可以放心投递</p>';
    } else {
        suggestionsArea.innerHTML = advice.map(item => `
            <div class="response-option">
                <h5>📌 ${item.issue} <span style="color: var(--on-surface-muted); font-weight: normal;">| ${item.scenario}</span></h5>
                <p style="margin: 0.5rem 0;">"${item.response}"</p>
                <p class="tips">💡 ${item.tips}</p>
            </div>
        `).join('');
    }

    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
