/**
 * 她职场 - 主入口文件
 * 
 * 功能说明：
 * - 初始化页面交互
 * - 处理导航和滚动
 * - 统一管理全局事件
 * 
 * 项目信息：
 * - 项目名称：她职场 - AI 职场性别平等赋能工具
 * - 参赛项目：TRAE SOLO 挑战赛「AI 无限职场」赛道
 * - 合作方：脉脉
 */

/**
 * 初始化导航功能
 * 
 * 功能特性：
 * - 平滑滚动到目标区域
 * - 更新导航栏激活状态
 * - 移动端菜单切换
 */
function initNavigation() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    // 导航链接点击事件
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                // 计算滚动位置（考虑固定导航栏高度）
                const navHeight = navbar.offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }

            // 更新激活状态
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            // 关闭移动端菜单
            navMenu.classList.remove('active');
        });
    });

    // 移动端菜单切换
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }

    // 滚动时更新导航状态
    window.addEventListener('scroll', function() {
        const scrollPosition = window.scrollY + navbar.offsetHeight + 100;

        // 更新导航栏样式
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.boxShadow = 'none';
        }

        // 更新激活的导航链接
        const sections = document.querySelectorAll('section[id]');
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
}

/**
 * 初始化动画效果
 * 
 * 功能特性：
 * - 元素进入视口时添加动画
 * - 使用 Intersection Observer API
 */
function initAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // 观察需要动画的元素
    const animateElements = document.querySelectorAll('.feature-card, .tool-container, .scenario-card');
    animateElements.forEach(el => observer.observe(el));
}

/**
 * 初始化统计数字动画
 * 
 * 功能特性：
 * - 数字从0增长到目标值
 * - 进入视口时触发
 */
function initStatsAnimation() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalValue = target.textContent;
                
                // 提取数字和单位
                const match = finalValue.match(/(\d+\.?\d*)%?/);
                if (match) {
                    const num = parseFloat(match[1]);
                    const isPercent = finalValue.includes('%');
                    animateNumber(target, 0, num, 1500, isPercent);
                }
                
                observer.unobserve(target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(stat => observer.observe(stat));
}

/**
 * 数字动画函数
 * 
 * @param {HTMLElement} element - 目标元素
 * @param {number} start - 起始值
 * @param {number} end - 结束值
 * @param {number} duration - 动画时长（毫秒）
 * @param {boolean} isPercent - 是否为百分比
 */
function animateNumber(element, start, end, duration, isPercent) {
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // 使用缓动函数
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const current = start + (end - start) * easeOutQuart;
        
        if (isPercent) {
            element.textContent = current.toFixed(1) + '%';
        } else {
            element.textContent = Math.round(current);
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

/**
 * 初始化工具提示
 * 
 * 功能特性：
 * - 鼠标悬停显示提示
 * - 支持动态内容
 */
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(el => {
        el.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.dataset.tooltip;
            tooltip.style.cssText = `
                position: absolute;
                background: var(--on-surface);
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 0.5rem;
                font-size: 0.875rem;
                z-index: 1000;
                white-space: nowrap;
            `;
            
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.top = `${rect.top - tooltip.offsetHeight - 8}px`;
            tooltip.style.left = `${rect.left + (rect.width - tooltip.offsetWidth) / 2}px`;
            
            this._tooltip = tooltip;
        });
        
        el.addEventListener('mouseleave', function() {
            if (this._tooltip) {
                this._tooltip.remove();
                this._tooltip = null;
            }
        });
    });
}

/**
 * 初始化键盘导航支持
 * 
 * 功能特性：
 * - 支持 Tab 键导航
 * - 支持 Enter 键触发
 */
function initKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        // Enter 键触发焦点元素的点击事件
        if (e.key === 'Enter') {
            const focused = document.activeElement;
            if (focused && (focused.tagName === 'BUTTON' || focused.tagName === 'A')) {
                focused.click();
            }
        }
        
        // Escape 键关闭移动端菜单
        if (e.key === 'Escape') {
            const navMenu = document.querySelector('.nav-menu');
            if (navMenu) {
                navMenu.classList.remove('active');
            }
        }
    });
}

/**
 * 初始化 AI 设置
 * 
 * 功能特性：
 * - 自动判断模式：配置了API Key则使用AI模式，否则使用规则模式
 * - API Key 配置弹窗管理
 * - 连接测试
 */
function initAISettings() {
    // 全局 AI 模式状态：根据是否配置了API Key自动判断
    window.isAIMode = AIService.isConfigured();

    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const apiKeyInput = document.getElementById('api-key-input');
    const saveBtn = document.getElementById('save-api-key-btn');
    const clearBtn = document.getElementById('clear-api-key-btn');
    const toggleVisibilityBtn = document.getElementById('toggle-key-visibility');
    const connectionStatus = document.getElementById('connection-status');

    // 如果已保存 API Key，填入输入框
    const savedKey = AIService.getApiKey();
    if (savedKey) {
        apiKeyInput.value = savedKey;
    }

    // 打开设置弹窗
    if (settingsBtn) {
        settingsBtn.addEventListener('click', function() {
            settingsModal.style.display = 'flex';
        });
    }

    // 关闭设置弹窗
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', function() {
            settingsModal.style.display = 'none';
        });
    }

    // 点击遮罩关闭
    if (settingsModal) {
        settingsModal.addEventListener('click', function(e) {
            if (e.target === settingsModal) {
                settingsModal.style.display = 'none';
            }
        });
    }

    // 切换 Key 显示/隐藏
    if (toggleVisibilityBtn) {
        toggleVisibilityBtn.addEventListener('click', function() {
            if (apiKeyInput.type === 'password') {
                apiKeyInput.type = 'text';
                this.textContent = '隐藏';
            } else {
                apiKeyInput.type = 'password';
                this.textContent = '显示';
            }
        });
    }

    // 保存 API Key 并测试连接
    if (saveBtn) {
        saveBtn.addEventListener('click', async function() {
            const key = apiKeyInput.value.trim();
            if (!key) {
                showConnectionStatus('error', '请输入 API Key');
                return;
            }

            saveBtn.disabled = true;
            saveBtn.textContent = '测试中...';
            connectionStatus.style.display = 'block';
            showConnectionStatus('', '正在测试连接...');

            AIService.setApiKey(key);

            const result = await AIService.testConnection();

            if (result.success) {
                showConnectionStatus('success', result.message);
                // 保存成功后自动启用AI模式
                window.isAIMode = true;
            } else {
                showConnectionStatus('error', result.message);
            }

            saveBtn.disabled = false;
            saveBtn.textContent = '保存并测试连接';
        });
    }

    // 清除 API Key
    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            AIService.clearApiKey();
            apiKeyInput.value = '';
            // 清除后自动切换到规则模式
            window.isAIMode = false;
            connectionStatus.style.display = 'block';
            showConnectionStatus('', 'API Key 已清除，已切换到规则模式');
        });
    }

    /**
     * 显示连接状态
     */
    function showConnectionStatus(type, message) {
        connectionStatus.style.display = 'block';
        connectionStatus.className = 'connection-status ' + type;
        connectionStatus.textContent = message;
    }
}

/**
 * 打印欢迎信息
 */
function printWelcomeMessage() {
    console.log('%c她职场 - AI 职场性别平等赋能工具', 'color: #0046c9; font-size: 20px; font-weight: bold;');
    console.log('%cTRAE SOLO 挑战赛作品 | 与脉脉联合发起', 'color: #666; font-size: 12px;');
    console.log('%c用 AI 打破职场偏见，赋能每一位职场女性', 'color: #3b82f6; font-size: 14px;');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    printWelcomeMessage();
    initNavigation();
    initAnimations();
    initStatsAnimation();
    initKeyboardNavigation();
    initAISettings();
    
    console.log('✅ 她职场应用初始化完成');
});

// 导出全局函数（供其他模块使用）
window.HerWorkplace = {
    initNavigation,
    initAnimations,
    initStatsAnimation,
    initAISettings
};
