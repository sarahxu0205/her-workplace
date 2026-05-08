/**
 * 职场偏见场景应对处理器
 * 
 * 功能说明：
 * - 展示职场偏见场景列表
 * - 按分类筛选场景
 * - 显示场景详情和应对策略
 * 
 * 使用示例：
 * renderScenariosGrid('all'); // 显示所有场景
 * showScenarioDetail('interview-1'); // 显示场景详情
 */

/**
 * 渲染场景网格
 * 
 * @param {string} category - 场景分类
 */
function renderScenariosGrid(category) {
    const grid = document.getElementById('scenarios-grid');
    const detailView = document.getElementById('scenario-detail');
    
    if (!grid) return;

    // 显示网格，隐藏详情
    grid.style.display = 'grid';
    detailView.style.display = 'none';

    // 筛选场景
    const filteredScenarios = category === 'all' 
        ? scenariosData 
        : scenariosData.filter(s => s.category === category);

    // 渲染场景卡片
    grid.innerHTML = filteredScenarios.map(scenario => `
        <div class="scenario-card" data-id="${scenario.id}">
            <span class="scenario-category">${categoryMap[scenario.category]}</span>
            <h4>${scenario.title}</h4>
            <p>${scenario.description}</p>
            <span style="color: var(--primary); font-size: 0.875rem;">查看应对策略 →</span>
        </div>
    `).join('');

    // 绑定点击事件
    grid.querySelectorAll('.scenario-card').forEach(card => {
        card.addEventListener('click', function() {
            const id = this.dataset.id;
            showScenarioDetail(id);
        });
    });
}

/**
 * 显示场景详情
 * 
 * @param {string} id - 场景ID
 */
function showScenarioDetail(id) {
    const scenario = scenariosData.find(s => s.id === id);
    if (!scenario) return;

    const grid = document.getElementById('scenarios-grid');
    const detailView = document.getElementById('scenario-detail');
    const contentArea = document.getElementById('scenario-content');

    // 隐藏网格，显示详情
    grid.style.display = 'none';
    detailView.style.display = 'block';

    // 渲染场景头部（标题和情境描述）
    let html = `
        <div class="scenario-full">
            <span class="scenario-category">${categoryMap[scenario.category]}</span>
            <h3>${scenario.title}</h3>
            
            <div class="scenario-section">
                <h4>📋 情境描述</h4>
                <p>${scenario.context}</p>
            </div>
            
            <div class="scenario-section">
                <h4>💡 应对策略</h4>
                <div class="response-options" id="scenario-responses">
    `;

    contentArea.innerHTML = html + '</div></div>';

    // 判断是否使用 AI 模式
    if (window.isAIMode && AIService.isConfigured()) {
        renderScenarioAIResponses(scenario, contentArea);
    } else {
        renderScenarioRuleResponses(scenario, contentArea);
    }

    // 滚动到详情区域
    detailView.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 使用 AI 生成场景应对策略
 * 
 * @param {object} scenario - 场景数据
 * @param {HTMLElement} contentArea - 内容容器
 */
async function renderScenarioAIResponses(scenario, contentArea) {
    const responsesContainer = document.getElementById('scenario-responses');
    if (!responsesContainer) return;

    // 显示 loading
    responsesContainer.innerHTML = '<div class="loading-indicator"><div class="loading-spinner"></div><span>AI 正在生成应对策略...</span></div>';

    try {
        const aiResult = await AIService.generateScenarioResponse(scenario.title, scenario.context);

        let responsesHtml = '<span class="ai-badge">🤖 AI 生成</span>';

        if (aiResult.raw) {
            responsesHtml += `<p style="white-space: pre-wrap;">${aiResult.raw}</p>`;
        } else {
            const responses = aiResult.responses || [];
            responses.forEach((response, index) => {
                responsesHtml += `
                    <div class="response-option">
                        <h5>策略${index + 1}：${response.type}</h5>
                        <p>"${response.content}"</p>
                        <p class="tips">💡 ${response.tips}</p>
                    </div>
                `;
            });

            if (aiResult.legalNote) {
                responsesHtml += `
                    <div class="scenario-section" style="background: rgba(239, 68, 68, 0.08); padding: 1rem; border-radius: 0.5rem; margin-top: 1rem;">
                        <h4 style="color: var(--danger);">⚖️ 法律提示</h4>
                        <p>${aiResult.legalNote}</p>
                    </div>
                `;
            }

            if (aiResult.extraAdvice) {
                responsesHtml += `
                    <div class="suggestion-box" style="margin-top: 1rem;">
                        <h5>额外建议</h5>
                        <p>${aiResult.extraAdvice}</p>
                    </div>
                `;
            }
        }

        responsesContainer.innerHTML = responsesHtml;
    } catch (error) {
        responsesContainer.innerHTML = `
            <p style="color: var(--danger);">❌ AI 生成失败：${error.message}</p>
            <p style="color: var(--on-surface-muted); margin-top: 0.5rem;">已切换到预设策略：</p>
        `;
        // 降级到规则模式
        renderScenarioRuleResponses(scenario, contentArea);
    }
}

/**
 * 使用预设规则渲染场景应对策略
 * 
 * @param {object} scenario - 场景数据
 * @param {HTMLElement} contentArea - 内容容器
 */
function renderScenarioRuleResponses(scenario, contentArea) {
    const responsesContainer = document.getElementById('scenario-responses');
    if (!responsesContainer) return;

    let html = '';

    scenario.responses.forEach((response, index) => {
        html += `
            <div class="response-option">
                <h5>策略${index + 1}：${response.type}</h5>
                <p>${response.content}</p>
                <p class="tips">✨ ${response.tips}</p>
            </div>
        `;
    });

    // 添加法律提示
    if (scenario.legalNote) {
        html += `
            <div class="scenario-section" style="background: rgba(239, 68, 68, 0.08); padding: 1rem; border-radius: 0.5rem; margin-top: 1rem;">
                <h4 style="color: var(--danger);">⚖️ 法律提示</h4>
                <p>${scenario.legalNote}</p>
            </div>
        `;
    }

    responsesContainer.innerHTML = html;
}

/**
 * 初始化场景处理器事件
 */
document.addEventListener('DOMContentLoaded', function() {
    // 分类筛选按钮
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 更新按钮状态
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 渲染对应分类的场景
            const category = this.dataset.category;
            renderScenariosGrid(category);
        });
    });

    // 返回按钮
    const backBtn = document.getElementById('back-to-scenarios');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            const grid = document.getElementById('scenarios-grid');
            const detailView = document.getElementById('scenario-detail');
            
            grid.style.display = 'grid';
            detailView.style.display = 'none';
        });
    }

    // 初始渲染所有场景
    renderScenariosGrid('all');
});
