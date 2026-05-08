/**
 * 简历优化助手
 * 
 * 功能说明：
 * - 检测简历中可能引发偏见的信息
 * - 提供空窗期解释话术
 * - 优化成就表达方式
 * 
 * 使用示例：
 * const suggestions = analyzeResume(resumeText);
 * const gapExplanation = getGapExplanation('maternity');
 * const achievement = optimizeAchievement(desc, result);
 */

// 空窗期解释话术库
const gapExplanations = {
    maternity: {
        title: '生育/育儿空窗期',
        templates: [
            {
                scenario: '简历上直接说明',
                content: '这段时间我专注于家庭，同时也在持续关注行业动态，通过在线课程保持专业技能的更新。现在家庭情况稳定，我已做好全职投入工作的准备。',
                tips: '强调持续学习和准备回归的态度'
            },
            {
                scenario: '面试时解释',
                content: '这段时间我选择了陪伴孩子成长，同时我也利用碎片时间完成了[相关课程/证书]，保持了对行业的敏感度。我相信这段经历让我更有责任感和时间管理能力。',
                tips: '展示这段时间的价值，而非空白'
            },
            {
                scenario: '强调技能保持',
                content: '在育儿期间，我通过[具体方式]保持专业技能：阅读行业报告、参加线上研讨会、完成[具体课程]。这些让我对[领域]有了新的思考角度。',
                tips: '用具体行动证明没有脱节'
            }
        ]
    },
    family: {
        title: '家庭照顾空窗期',
        templates: [
            {
                scenario: '简历上直接说明',
                content: '这段时间我承担了家庭照顾责任，同时也在积极准备职业转型。我利用业余时间学习了[技能]，完成了[项目/课程]，为重新进入职场做好了充分准备。',
                tips: '强调主动学习和准备'
            },
            {
                scenario: '面试时解释',
                content: '家庭责任是我人生的重要部分，这段时间让我学会了更好地管理时间和处理复杂情况。现在家庭情况稳定，我可以全身心投入工作。',
                tips: '展示这段时间获得的能力'
            },
            {
                scenario: '强调成长',
                content: '照顾家人的经历让我培养了更强的耐心、同理心和危机处理能力，这些都是职场中非常宝贵的软技能。',
                tips: '将经历转化为能力'
            }
        ]
    },
    health: {
        title: '健康/休养空窗期',
        templates: [
            {
                scenario: '简历上直接说明',
                content: '这段时间我专注于身体调养，现已完全恢复健康。休养期间我保持了对行业的关注，并通过[具体方式]持续学习。',
                tips: '强调已恢复，避免过多细节'
            },
            {
                scenario: '面试时解释',
                content: '这段时间我选择了调整身心状态，现在我已经完全恢复，精力充沛，准备好迎接新的工作挑战。',
                tips: '简洁说明，强调当前状态良好'
            },
            {
                scenario: '积极解读',
                content: '这段休息时间让我有机会重新审视职业规划，明确了自己的发展方向。我利用这段时间完成了[具体学习]，为下一阶段做好了准备。',
                tips: '展示主动规划的态度'
            }
        ]
    },
    learning: {
        title: '学习提升空窗期',
        templates: [
            {
                scenario: '简历上直接说明',
                content: '这段时间我专注于系统学习[领域知识]，完成了[课程/证书]，参与了[项目]，为职业转型/提升做好了充分准备。',
                tips: '这是最容易解释的空窗期类型'
            },
            {
                scenario: '面试时解释',
                content: '我主动选择这段时间进行深度学习，系统提升了[技能]。我完成了[具体成果]，这些新技能将帮助我在新岗位上更好地发挥价值。',
                tips: '强调主动性和具体成果'
            },
            {
                scenario: '展示成果',
                content: '在这段学习期间，我：\n1. 完成了[课程名称]，获得了[证书]\n2. 独立完成了[项目名称]\n3. 在[平台]发表了[数量]篇文章\n这些经历让我对[领域]有了更深入的理解。',
                tips: '用具体成果说话'
            }
        ]
    }
};

// 简历偏见检测关键词
const resumeBiasKeywords = [
    { pattern: /已婚|未婚|离异|单身/g, type: '婚育状态', severity: 'high', suggestion: '删除婚姻状态信息，这与工作能力无关' },
    { pattern: /有孩子|无孩子|已育|未育|孩子.*岁/g, type: '生育信息', severity: 'high', suggestion: '删除生育相关信息，这是隐私' },
    { pattern: /怀孕|备孕|产假/g, type: '生育计划', severity: 'high', suggestion: '删除生育计划相关信息' },
    { pattern: /年龄.*岁|出生.*年|现年.*岁/g, type: '年龄信息', severity: 'medium', suggestion: '考虑删除年龄信息，除非岗位有明确要求' },
    { pattern: /照片|头像/g, type: '外貌相关', severity: 'low', suggestion: '简历照片应专业、中性，避免过度修饰' },
    { pattern: /漂亮|帅气|形象好|气质佳/g, type: '外貌描述', severity: 'medium', suggestion: '删除外貌描述，聚焦专业能力' },
    { pattern: /贤惠|温柔|体贴|乖巧/g, type: '性别刻板印象', severity: 'high', suggestion: '使用专业能力描述替代，如"善于沟通"、"注重细节"' },
    { pattern: /帮忙|协助|配合.*工作/g, type: '弱化表达', severity: 'medium', suggestion: '使用更主动的表达，如"负责"、"主导"、"推动"' },
];

/**
 * 分析简历中的偏见风险
 * 
 * @param {string} text - 简历文本
 * @returns {object} 分析结果
 */
function analyzeResume(text) {
    if (!text || text.trim().length === 0) {
        return {
            issues: [],
            suggestions: [],
            error: '请输入简历内容'
        };
    }

    const issues = [];
    const suggestions = [];

    resumeBiasKeywords.forEach(item => {
        const matches = text.match(item.pattern);
        if (matches) {
            issues.push({
                type: item.type,
                matches: matches,
                severity: item.severity,
                suggestion: item.suggestion
            });
        }
    });

    // 检查成就表达
    const weakExpressions = checkWeakExpressions(text);
    if (weakExpressions.length > 0) {
        suggestions.push({
            type: 'expression',
            title: '建议优化表达方式',
            items: weakExpressions
        });
    }

    // 通用建议
    suggestions.push({
        type: 'general',
        title: '简历优化建议',
        tips: [
            '用数据和成果说话，而非主观描述',
            '使用主动动词开头：负责、主导、推动、实现、优化',
            '量化成果：提升了X%，节省了Y时间，管理了Z人团队',
            '删除与岗位无关的个人信息',
            '突出核心能力，弱化性别刻板印象'
        ]
    });

    return {
        issues,
        suggestions,
        hasHighRisk: issues.some(i => i.severity === 'high')
    };
}

/**
 * 检查弱化表达
 * 
 * @param {string} text - 文本
 * @returns {array} 弱化表达列表
 */
function checkWeakExpressions(text) {
    const weakPatterns = [
        { pattern: /帮忙/g, better: '协助、支持' },
        { pattern: /参与了/g, better: '参与了→负责了、主导了' },
        { pattern: /负责.*的/g, better: '负责XX工作→主导XX项目，实现XX成果' },
        { pattern: /协助.*完成/g, better: '协助完成→推动完成、促成' },
        { pattern: /学习能力强/g, better: '学习能力强→2周内掌握XX技能并应用到项目中' },
        { pattern: /沟通能力强/g, better: '沟通能力强→协调跨部门合作，推动XX项目落地' },
    ];

    const results = [];
    weakPatterns.forEach(item => {
        if (item.pattern.test(text)) {
            results.push({
                original: item.pattern.source,
                suggestion: item.better
            });
        }
    });

    return results;
}

/**
 * 获取空窗期解释话术
 * 
 * @param {string} type - 空窗期类型
 * @returns {object} 话术内容
 */
function getGapExplanation(type) {
    return gapExplanations[type] || null;
}

/**
 * 优化成就表达
 * 
 * @param {string} desc - 成就描述
 * @param {string} result - 成果
 * @returns {object} 优化后的表达
 */
function optimizeAchievement(desc, result) {
    if (!desc || !result) {
        return {
            error: '请填写完整信息'
        };
    }

    // 生成优化后的表达
    const optimizedExpressions = [
        {
            type: '数据驱动型',
            content: `${desc}，${result}`,
            tips: '用具体数据展示成果，更有说服力'
        },
        {
            type: '能力突出型',
            content: `主导完成${desc}，成功实现${result}，展现了项目管理能力和结果导向思维`,
            tips: '突出核心能力和思维方式'
        },
        {
            type: '影响力型',
            content: `通过${desc}，为公司${result}，该成果获得团队认可并作为最佳实践推广`,
            tips: '展示影响力和认可度'
        }
    ];

    return {
        original: `${desc}，${result}`,
        optimized: optimizedExpressions
    };
}

/**
 * 渲染简历分析结果
 * 
 * @param {object} result - 分析结果
 */
function renderResumeResult(result) {
    const resultArea = document.getElementById('resume-result');
    const suggestionsArea = document.getElementById('resume-suggestions');

    resultArea.style.display = 'block';

    if (result.issues.length === 0) {
        suggestionsArea.innerHTML = `
            <div class="suggestion-box" style="border-left-color: var(--success);">
                <h5 style="color: var(--success);">✅ 未发现明显的偏见风险</h5>
                <p>您的简历整体较好，建议继续优化表达方式，突出专业能力。</p>
            </div>
        `;
    } else {
        let html = '';

        // 显示发现的问题
        if (result.hasHighRisk) {
            html += `
                <div class="bias-item high">
                    <div>
                        <strong>⚠️ 发现高风险问题</strong>
                        <p style="margin: 0.5rem 0 0 0;">您的简历中包含可能引发歧视的敏感信息，建议删除。</p>
                    </div>
                </div>
            `;
        }

        result.issues.forEach(issue => {
            html += `
                <div class="bias-item ${issue.severity}">
                    <div>
                        <span class="bias-word">${issue.type}</span>
                        <p style="margin: 0.5rem 0; color: var(--on-surface-variant);">
                            发现内容：${issue.matches.join('、')}
                        </p>
                        <p style="margin: 0; color: var(--primary);">
                            💡 ${issue.suggestion}
                        </p>
                    </div>
                </div>
            `;
        });

        suggestionsArea.innerHTML = html;
    }

    // 滚动到结果区域
    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 渲染空窗期解释话术
 * 
 * @param {string} type - 空窗期类型
 */
function renderGapExplanation(type) {
    const explanation = getGapExplanation(type);
    const resultArea = document.getElementById('gap-result');
    const suggestionsArea = document.getElementById('gap-suggestions');

    if (!explanation) return;

    resultArea.style.display = 'block';

    let html = `<h4 style="margin-bottom: 1rem;">${explanation.title}</h4>`;

    explanation.templates.forEach((template, index) => {
        html += `
            <div class="response-option">
                <h5>场景${index + 1}：${template.scenario}</h5>
                <p>"${template.content}"</p>
                <p class="tips">💡 ${template.tips}</p>
            </div>
        `;
    });

    suggestionsArea.innerHTML = html;
    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 渲染成就表达优化结果
 * 
 * @param {object} result - 优化结果
 */
function renderAchievementResult(result) {
    const resultArea = document.getElementById('achievement-result-area');
    const suggestionsArea = document.getElementById('achievement-suggestions');

    resultArea.style.display = 'block';

    let html = `
        <div class="suggestion-box" style="border-left-color: var(--info);">
            <h5 style="color: var(--info);">原始表达</h5>
            <p>${result.original}</p>
        </div>
    `;

    result.optimized.forEach(item => {
        html += `
            <div class="response-option">
                <h5>${item.type}</h5>
                <p>"${item.content}"</p>
                <p class="tips">💡 ${item.tips}</p>
            </div>
        `;
    });

    suggestionsArea.innerHTML = html;
    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 初始化简历优化事件
document.addEventListener('DOMContentLoaded', function() {
    // 标签页切换
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // 更新按钮状态
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 更新内容显示
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(tabId).classList.add('active');
        });
    });

    // 简历分析按钮
    const resumeAnalyzeBtn = document.getElementById('resume-analyze-btn');
    const resumeInput = document.getElementById('resume-input');
    if (resumeAnalyzeBtn) {
        resumeAnalyzeBtn.addEventListener('click', async function() {
            const text = resumeInput.value;
            if (!text.trim()) return;

            const resultArea = document.getElementById('resume-result');
            const suggestionsArea = document.getElementById('resume-suggestions');

            if (window.isAIMode && AIService.isConfigured()) {
                resultArea.style.display = 'block';
                suggestionsArea.innerHTML = '<div class="loading-indicator"><div class="loading-spinner"></div><span>AI 正在分析简历...</span></div>';
                try {
                    const aiResult = await AIService.optimizeResume(text);
                    renderResumeAIResult(aiResult);
                } catch (error) {
                    suggestionsArea.innerHTML = `<p style="color: var(--danger);">❌ AI 分析失败：${error.message}</p>`;
                }
            } else {
                const result = analyzeResume(text);
                renderResumeResult(result);
            }
        });
    }

    // 清空按钮
    const resumeClearBtn = document.getElementById('resume-clear-btn');
    if (resumeClearBtn) {
        resumeClearBtn.addEventListener('click', function() {
            resumeInput.value = '';
            document.getElementById('resume-result').style.display = 'none';
        });
    }

    // 加载示例按钮
    const resumeSampleBtn = document.getElementById('resume-sample-btn');
    if (resumeSampleBtn) {
        resumeSampleBtn.addEventListener('click', function() {
            resumeInput.value = sampleResume || '';
        });
    }

    // 空窗期选项卡
    const gapCards = document.querySelectorAll('.gap-card');
    gapCards.forEach(card => {
        card.addEventListener('click', async function() {
            gapCards.forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            const type = this.dataset.type;
            const resultArea = document.getElementById('gap-result');
            const suggestionsArea = document.getElementById('gap-suggestions');

            if (window.isAIMode && AIService.isConfigured()) {
                resultArea.style.display = 'block';
                suggestionsArea.innerHTML = '<div class="loading-indicator"><div class="loading-spinner"></div><span>AI 正在生成话术...</span></div>';
                try {
                    const aiResult = await AIService.generateGapExplanation(type);
                    renderGapAIResult(aiResult);
                } catch (error) {
                    suggestionsArea.innerHTML = `<p style="color: var(--danger);">❌ 生成失败：${error.message}</p>`;
                }
            } else {
                renderGapExplanation(type);
            }
        });
    });

    // 成就表达优化按钮
    const achievementBtn = document.getElementById('achievement-generate-btn');
    if (achievementBtn) {
        achievementBtn.addEventListener('click', async function() {
            const desc = document.getElementById('achievement-desc').value;
            const result = document.getElementById('achievement-result').value;
            if (!desc || !result) return;

            const resultArea = document.getElementById('achievement-result-area');
            const suggestionsArea = document.getElementById('achievement-suggestions');

            if (window.isAIMode && AIService.isConfigured()) {
                resultArea.style.display = 'block';
                suggestionsArea.innerHTML = '<div class="loading-indicator"><div class="loading-spinner"></div><span>AI 正在优化表达...</span></div>';
                try {
                    const aiResult = await AIService.optimizeAchievement(desc, result);
                    renderAchievementAIResult(aiResult);
                } catch (error) {
                    suggestionsArea.innerHTML = `<p style="color: var(--danger);">❌ 生成失败：${error.message}</p>`;
                }
            } else {
                const optimized = optimizeAchievement(desc, result);
                renderAchievementResult(optimized);
            }
        });
    }

    // 成就表达加载示例按钮
    const achievementSampleBtn = document.getElementById('achievement-sample-btn');
    if (achievementSampleBtn) {
        achievementSampleBtn.addEventListener('click', function() {
            document.getElementById('achievement-desc').value = sampleAchievement.desc;
            document.getElementById('achievement-result').value = sampleAchievement.result;
        });
    }
});

/**
 * 渲染 AI 简历分析结果
 */
function renderResumeAIResult(data) {
    const resultArea = document.getElementById('resume-result');
    const suggestionsArea = document.getElementById('resume-suggestions');
    resultArea.style.display = 'block';

    let html = '<span class="ai-badge">🤖 AI 分析</span>';

    if (data.raw) {
        html += `<p style="color: var(--on-surface-variant); white-space: pre-wrap;">${data.raw}</p>`;
    } else {
        const issues = data.issues || [];
        if (issues.length === 0) {
            html += '<p style="color: var(--success);">✅ 未发现明显的偏见风险</p>';
        } else {
            issues.forEach(issue => {
                html += `
                    <div class="bias-item ${issue.severity}">
                        <div>
                            <span class="bias-word">${issue.type || issue.original}</span>
                            <p style="margin: 0.5rem 0; color: var(--on-surface-variant);">${issue.original || ''}</p>
                            <p style="margin: 0; color: var(--primary);">💡 ${issue.suggestion || ''}</p>
                        </div>
                    </div>
                `;
            });
        }

        if (data.overallSuggestion) {
            html += `<div class="suggestion-box"><h5>整体建议</h5><p>${data.overallSuggestion}</p></div>`;
        }
        if (data.optimizedVersion) {
            html += `<div class="suggestion-box"><h5>优化示例</h5><p style="white-space: pre-wrap;">${data.optimizedVersion}</p></div>`;
        }
    }

    suggestionsArea.innerHTML = html;
    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 渲染 AI 空窗期话术结果
 */
function renderGapAIResult(data) {
    const resultArea = document.getElementById('gap-result');
    const suggestionsArea = document.getElementById('gap-suggestions');
    resultArea.style.display = 'block';

    let html = `<span class="ai-badge">🤖 AI 生成</span>`;
    html += `<h4 style="margin-bottom: 1rem;">${data.title || '空窗期解释'}</h4>`;

    const scripts = data.scripts || [];
    scripts.forEach(script => {
        html += `
            <div class="response-option">
                <h5>${script.scenario}</h5>
                <p>"${script.content}"</p>
                <p class="tips">💡 ${script.tips}</p>
            </div>
        `;
    });

    if (data.generalTips) {
        html += '<div class="suggestion-box"><h5>通用建议</h5><ul>';
        data.generalTips.forEach(tip => { html += `<li>${tip}</li>`; });
        html += '</ul></div>';
    }

    suggestionsArea.innerHTML = html;
    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 渲染 AI 成就表达优化结果
 */
function renderAchievementAIResult(data) {
    const resultArea = document.getElementById('achievement-result-area');
    const suggestionsArea = document.getElementById('achievement-suggestions');
    resultArea.style.display = 'block';

    let html = '<span class="ai-badge">🤖 AI 优化</span>';

    if (data.original) {
        html += `<div class="suggestion-box"><h5 style="color: var(--info);">原始表达</h5><p>${data.original}</p></div>`;
    }

    const optimized = data.optimized || [];
    optimized.forEach(item => {
        html += `
            <div class="response-option">
                <h5>${item.type}</h5>
                <p>"${item.content}"</p>
                <p class="tips">💡 ${item.tips}</p>
            </div>
        `;
    });

    suggestionsArea.innerHTML = html;
    resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
