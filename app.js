// 全局状态
const state = {
    image: null,
    imageUrl: null,
    subtitles: [],
    styles: {
        fontSize: 32,
        fontColor: '#ffffff',
        subtitlePadding: 0.5,
        lineHeight: 1.5,
        textAlign: 'center',
        stroke: {
            enabled: false,
            width: 3,
            color: '#000000'
        },
        shadow: {
            enabled: false,
            blur: 5,
            color: '#000000'
        },
        background: {
            enabled: false,
            opacity: 0.7
        }
    }
};

// DOM 元素
const elements = {
    uploadArea: document.getElementById('uploadArea'),
    imageInput: document.getElementById('imageInput'),
    imageInfo: document.getElementById('imageInfo'),
    imageName: document.getElementById('imageName'),
    removeImage: document.getElementById('removeImage'),
    subtitleInput: document.getElementById('subtitleInput'),
    subtitleCount: document.getElementById('subtitleCount'),
    previewCanvas: document.getElementById('previewCanvas'),
    previewContainer: document.getElementById('previewContainer'),
    exportBtn: document.getElementById('exportBtn'),
    exportOptions: document.getElementById('exportOptions'),
    viewCount: document.getElementById('viewCount'),
    
    // 样式控制
    fontSize: document.getElementById('fontSize'),
    fontSizeValue: document.getElementById('fontSizeValue'),
    fontColor: document.getElementById('fontColor'),
    fontColorText: document.getElementById('fontColorText'),
    subtitlePadding: document.getElementById('subtitlePadding'),
    subtitlePaddingValue: document.getElementById('subtitlePaddingValue'),
    lineHeight: document.getElementById('lineHeight'),
    lineHeightValue: document.getElementById('lineHeightValue'),
    alignLeft: document.getElementById('alignLeft'),
    alignCenter: document.getElementById('alignCenter'),
    alignRight: document.getElementById('alignRight'),
    enableStroke: document.getElementById('enableStroke'),
    strokeOptions: document.getElementById('strokeOptions'),
    strokeWidth: document.getElementById('strokeWidth'),
    strokeWidthValue: document.getElementById('strokeWidthValue'),
    strokeColor: document.getElementById('strokeColor'),
    strokeColorText: document.getElementById('strokeColorText'),
    enableShadow: document.getElementById('enableShadow'),
    shadowOptions: document.getElementById('shadowOptions'),
    shadowBlur: document.getElementById('shadowBlur'),
    shadowBlurValue: document.getElementById('shadowBlurValue'),
    shadowColor: document.getElementById('shadowColor'),
    shadowColorText: document.getElementById('shadowColorText'),
    enableBackground: document.getElementById('enableBackground'),
    backgroundOptions: document.getElementById('backgroundOptions'),
    backgroundOpacity: document.getElementById('backgroundOpacity'),
    backgroundOpacityValue: document.getElementById('backgroundOpacityValue')
};

// 初始化
function init() {
    setupEventListeners();
    loadSavedStyles();
    updateSubtitleCount();
    updateViewCount();
}

// 更新访问量统计
function updateViewCount() {
    let viewCount = parseInt(localStorage.getItem('viewCount') || '0');
    viewCount++;
    localStorage.setItem('viewCount', viewCount.toString());
    
    // 格式化显示（超过1000显示为1.2k格式）
    const formattedCount = viewCount >= 1000 
        ? (viewCount / 1000).toFixed(1) + 'k' 
        : viewCount.toString();
    
    if (elements.viewCount) {
        elements.viewCount.textContent = formattedCount;
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 图片上传
    elements.uploadArea.addEventListener('click', () => elements.imageInput.click());
    elements.uploadArea.addEventListener('dragover', handleDragOver);
    elements.uploadArea.addEventListener('drop', handleDrop);
    elements.imageInput.addEventListener('change', handleImageSelect);
    elements.removeImage.addEventListener('click', removeImage);

    // 字幕输入
    elements.subtitleInput.addEventListener('input', handleSubtitleInput);

    // 样式控制
    elements.fontSize.addEventListener('input', () => updateStyle('fontSize', parseInt(elements.fontSize.value)));
    elements.fontColor.addEventListener('input', () => updateStyle('fontColor', elements.fontColor.value));
    elements.fontColorText.addEventListener('input', () => {
        const color = elements.fontColorText.value;
        if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
            updateStyle('fontColor', color);
            elements.fontColor.value = color;
        }
    });
    elements.subtitlePadding.addEventListener('input', () => updateStyle('subtitlePadding', parseFloat(elements.subtitlePadding.value)));
    elements.lineHeight.addEventListener('input', () => updateStyle('lineHeight', parseFloat(elements.lineHeight.value)));
    
    // 对齐方式
    [elements.alignLeft, elements.alignCenter, elements.alignRight].forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-toggle').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateStyle('textAlign', btn.dataset.align);
        });
    });

    // 描边
    elements.enableStroke.addEventListener('change', () => {
        state.styles.stroke.enabled = elements.enableStroke.checked;
        elements.strokeOptions.style.display = state.styles.stroke.enabled ? 'block' : 'none';
        renderPreview();
    });
    elements.strokeWidth.addEventListener('input', () => {
        state.styles.stroke.width = parseInt(elements.strokeWidth.value);
        updateStrokeDisplay();
        renderPreview();
    });
    elements.strokeColor.addEventListener('input', () => {
        state.styles.stroke.color = elements.strokeColor.value;
        elements.strokeColorText.value = elements.strokeColor.value;
        renderPreview();
    });
    elements.strokeColorText.addEventListener('input', () => {
        const color = elements.strokeColorText.value;
        if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
            state.styles.stroke.color = color;
            elements.strokeColor.value = color;
            renderPreview();
        }
    });

    // 阴影
    elements.enableShadow.addEventListener('change', () => {
        state.styles.shadow.enabled = elements.enableShadow.checked;
        elements.shadowOptions.style.display = state.styles.shadow.enabled ? 'block' : 'none';
        renderPreview();
    });
    elements.shadowBlur.addEventListener('input', () => {
        state.styles.shadow.blur = parseInt(elements.shadowBlur.value);
        updateShadowDisplay();
        renderPreview();
    });
    elements.shadowColor.addEventListener('input', () => {
        state.styles.shadow.color = elements.shadowColor.value;
        elements.shadowColorText.value = elements.shadowColor.value;
        renderPreview();
    });
    elements.shadowColorText.addEventListener('input', () => {
        const color = elements.shadowColorText.value;
        if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
            state.styles.shadow.color = color;
            elements.shadowColor.value = color;
            renderPreview();
        }
    });

    // 背景
    elements.enableBackground.addEventListener('change', () => {
        state.styles.background.enabled = elements.enableBackground.checked;
        elements.backgroundOptions.style.display = state.styles.background.enabled ? 'block' : 'none';
        renderPreview();
    });
    elements.backgroundOpacity.addEventListener('input', () => {
        state.styles.background.opacity = parseFloat(elements.backgroundOpacity.value);
        updateBackgroundDisplay();
        renderPreview();
    });

    // 导出
    elements.exportBtn.addEventListener('click', exportImage);
}

// 拖拽处理
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.style.borderColor = '#667eea';
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.style.borderColor = '#ccc';
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        loadImage(files[0]);
    }
}

function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file) {
        loadImage(file);
    }
}

// 加载图片
function loadImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        state.imageUrl = e.target.result;
        const img = new Image();
        img.onload = () => {
            state.image = img;
            elements.imageName.textContent = file.name;
            elements.imageInfo.style.display = 'flex';
            elements.exportBtn.disabled = false;
            elements.exportOptions.style.display = 'flex';
            renderPreview();
        };
        img.src = state.imageUrl;
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    state.image = null;
    state.imageUrl = null;
    elements.imageInfo.style.display = 'none';
    elements.previewCanvas.classList.remove('show');
    elements.exportBtn.disabled = true;
    elements.exportOptions.style.display = 'none';
    elements.imageInput.value = '';
}

// 字幕输入处理
function handleSubtitleInput() {
    const text = elements.subtitleInput.value;
    state.subtitles = text.split('\n').filter(line => line.trim().length > 0);
    updateSubtitleCount();
    renderPreview();
}

function updateSubtitleCount() {
    elements.subtitleCount.textContent = state.subtitles.length;
}

// 样式更新
function updateStyle(key, value) {
    state.styles[key] = value;
    updateStyleDisplays();
    renderPreview();
    saveStyles();
}

function updateStyleDisplays() {
    elements.fontSizeValue.textContent = state.styles.fontSize;
    elements.fontColor.value = state.styles.fontColor;
    elements.fontColorText.value = state.styles.fontColor;
    elements.subtitlePaddingValue.textContent = state.styles.subtitlePadding.toFixed(1);
    elements.lineHeightValue.textContent = state.styles.lineHeight.toFixed(1);
}

function updateStrokeDisplay() {
    elements.strokeWidthValue.textContent = state.styles.stroke.width;
}

function updateShadowDisplay() {
    elements.shadowBlurValue.textContent = state.styles.shadow.blur;
}

function updateBackgroundDisplay() {
    elements.backgroundOpacityValue.textContent = Math.round(state.styles.background.opacity * 100);
}

// 渲染预览
function renderPreview() {
    if (!state.image || state.subtitles.length === 0) {
        return;
    }

    const canvas = elements.previewCanvas;
    const ctx = canvas.getContext('2d');
    
    // 设置画布尺寸
    const maxWidth = elements.previewContainer.clientWidth - 40;
    const maxHeight = elements.previewContainer.clientHeight - 40;
    
    const styles = state.styles;
    const fontSize = styles.fontSize;
    const lineHeight = fontSize * styles.lineHeight;
    
    // 先设置字体以测量文本
    ctx.font = `bold ${fontSize}px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif`;
    
    // 计算每行字幕区域的高度（多帧拼接效果，每行独立区域）
    const padding = fontSize * styles.subtitlePadding; // 上下边距
    const singleLineHeight = lineHeight + padding * 2; // 每行字幕区域的高度
    const subtitleAreaHeight = state.subtitles.length * singleLineHeight; // 字幕区域总高度
    
    // 原始图片尺寸
    const originalWidth = state.image.width;
    const originalHeight = state.image.height;
    
    // 最终画布尺寸（图片高度 + 字幕区域高度）
    const finalWidth = originalWidth;
    const finalHeight = originalHeight + subtitleAreaHeight;
    
    // 计算缩放比例以适应预览区域
    const scale = Math.min(maxWidth / finalWidth, maxHeight / finalHeight, 1);
    
    const canvasWidth = finalWidth * scale;
    const canvasHeight = finalHeight * scale;
    const imageHeight = originalHeight * scale;
    const scaledSubtitleAreaHeight = subtitleAreaHeight * scale;
    const scaledSingleLineHeight = singleLineHeight * scale;
    const scaledFontSize = fontSize * scale;
    const scaledLineHeight = scaledFontSize * styles.lineHeight;
    const scaledPadding = padding * scale;
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    // 1. 绘制原图（完整显示，包括自带的字幕）
    ctx.drawImage(state.image, 0, 0, canvasWidth, imageHeight);
    
    // 2. 从原图底部提取背景区域（用于每个字幕行）
    const sourceBottomHeight = Math.min(originalHeight * 0.15, singleLineHeight);
    const sourceY = originalHeight - sourceBottomHeight;
    
    // 创建临时画布提取底部区域
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = originalWidth;
    tempCanvas.height = sourceBottomHeight;
    tempCtx.drawImage(
        state.image,
        0, sourceY, originalWidth, sourceBottomHeight,  // 源区域
        0, 0, originalWidth, sourceBottomHeight          // 目标区域
    );
    
    // 3. 为每一行字幕创建独立的区域（多帧拼接效果）
    let currentY = imageHeight;
    
    for (let i = 0; i < state.subtitles.length; i++) {
        const text = state.subtitles[i];
        const lineAreaY = currentY;
        const scaledLineAreaHeight = scaledSingleLineHeight;
        
        // 3.1 绘制这一行的背景（使用原图底部）
        ctx.drawImage(
            tempCanvas,
            0, 0, originalWidth, sourceBottomHeight,  // 源区域
            0, lineAreaY, canvasWidth, scaledLineAreaHeight  // 目标区域（拉伸到这一行的高度）
        );
        
        // 3.2 如果需要，添加半透明遮罩让字幕更清晰
        if (styles.background.enabled) {
            ctx.fillStyle = `rgba(0, 0, 0, ${styles.background.opacity})`;
            ctx.fillRect(0, lineAreaY, canvasWidth, scaledLineAreaHeight);
        }
        
        // 3.3 在这一行区域内绘制字幕文本（垂直居中）
        ctx.font = `bold ${scaledFontSize}px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif`;
        ctx.textAlign = styles.textAlign;
        ctx.textBaseline = 'middle'; // 使用 middle 实现垂直居中
        
        // 计算文本位置（水平对齐 + 垂直居中）
        let x;
        if (styles.textAlign === 'center') {
            x = canvasWidth / 2;
        } else if (styles.textAlign === 'right') {
            x = canvasWidth - scaledPadding;
        } else {
            x = scaledPadding;
        }
        const textY = lineAreaY + scaledLineAreaHeight / 2; // 垂直居中
        
        // 绘制阴影（如果启用）
        if (styles.shadow.enabled) {
            ctx.shadowColor = styles.shadow.color;
            ctx.shadowBlur = styles.shadow.blur * scale;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2 * scale;
        } else {
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
        }
        
        // 绘制描边（如果启用）
        if (styles.stroke.enabled) {
            ctx.strokeStyle = styles.stroke.color;
            ctx.lineWidth = styles.stroke.width * scale;
            ctx.strokeText(text, x, textY);
        }
        
        // 绘制文本
        ctx.fillStyle = styles.fontColor;
        ctx.fillText(text, x, textY);
        
        // 移动到下一行区域
        currentY += scaledLineAreaHeight;
    }
    
    canvas.classList.add('show');
}

// 导出图片
function exportImage() {
    if (!state.image || state.subtitles.length === 0) {
        return;
    }
    
    const format = document.querySelector('input[name="exportFormat"]:checked').value;
    
    // 创建全尺寸画布
    const exportCanvas = document.createElement('canvas');
    const ctx = exportCanvas.getContext('2d');
    
    const styles = state.styles;
    const fontSize = styles.fontSize;
    const lineHeight = fontSize * styles.lineHeight;
    
    // 先设置字体以测量文本
    ctx.font = `bold ${fontSize}px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif`;
    
    // 计算每行字幕区域的高度（多帧拼接效果，每行独立区域）
    const padding = fontSize * styles.subtitlePadding; // 上下边距
    const singleLineHeight = lineHeight + padding * 2; // 每行字幕区域的高度
    const subtitleAreaHeight = state.subtitles.length * singleLineHeight; // 字幕区域总高度
    
    // 原始图片尺寸
    const originalWidth = state.image.width;
    const originalHeight = state.image.height;
    
    // 最终画布尺寸（图片高度 + 字幕区域高度）
    exportCanvas.width = originalWidth;
    exportCanvas.height = originalHeight + subtitleAreaHeight;
    
    // 1. 绘制原图（完整显示，包括自带的字幕）
    ctx.drawImage(state.image, 0, 0);
    
    // 2. 从原图底部提取背景区域（用于每个字幕行）
    const sourceBottomHeight = Math.min(originalHeight * 0.15, singleLineHeight);
    const sourceY = originalHeight - sourceBottomHeight;
    
    // 创建临时画布提取底部区域
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = originalWidth;
    tempCanvas.height = sourceBottomHeight;
    tempCtx.drawImage(
        state.image,
        0, sourceY, originalWidth, sourceBottomHeight,  // 源区域
        0, 0, originalWidth, sourceBottomHeight          // 目标区域
    );
    
    // 3. 为每一行字幕创建独立的区域（多帧拼接效果）
    let currentY = originalHeight;
    
    for (let i = 0; i < state.subtitles.length; i++) {
        const text = state.subtitles[i];
        const lineAreaY = currentY;
        const lineAreaHeight = singleLineHeight;
        
        // 3.1 绘制这一行的背景（使用原图底部）
        ctx.drawImage(
            tempCanvas,
            0, 0, originalWidth, sourceBottomHeight,  // 源区域
            0, lineAreaY, exportCanvas.width, lineAreaHeight  // 目标区域（拉伸到这一行的高度）
        );
        
        // 3.2 如果需要，添加半透明遮罩让字幕更清晰
        if (styles.background.enabled) {
            ctx.fillStyle = `rgba(0, 0, 0, ${styles.background.opacity})`;
            ctx.fillRect(0, lineAreaY, exportCanvas.width, lineAreaHeight);
        }
        
        // 3.3 在这一行区域内绘制字幕文本（垂直居中）
        ctx.font = `bold ${fontSize}px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif`;
        ctx.textAlign = styles.textAlign;
        ctx.textBaseline = 'middle'; // 使用 middle 实现垂直居中
        
        // 计算文本位置（水平对齐 + 垂直居中）
        let x;
        if (styles.textAlign === 'center') {
            x = exportCanvas.width / 2;
        } else if (styles.textAlign === 'right') {
            x = exportCanvas.width - padding;
        } else {
            x = padding;
        }
        const textY = lineAreaY + lineAreaHeight / 2; // 垂直居中
        
        // 绘制阴影（如果启用）
        if (styles.shadow.enabled) {
            ctx.shadowColor = styles.shadow.color;
            ctx.shadowBlur = styles.shadow.blur;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 2;
        } else {
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
        }
        
        // 绘制描边（如果启用）
        if (styles.stroke.enabled) {
            ctx.strokeStyle = styles.stroke.color;
            ctx.lineWidth = styles.stroke.width;
            ctx.strokeText(text, x, textY);
        }
        
        // 绘制文本
        ctx.fillStyle = styles.fontColor;
        ctx.fillText(text, x, textY);
        
        // 移动到下一行区域
        currentY += lineAreaHeight;
    }
    
    // 导出
    const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const quality = format === 'jpg' ? 0.92 : undefined;
    
    exportCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `subtitle-image.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, mimeType, quality);
}

// 保存和加载样式
function saveStyles() {
    localStorage.setItem('subtitleStyles', JSON.stringify(state.styles));
}

function loadSavedStyles() {
    const saved = localStorage.getItem('subtitleStyles');
    if (saved) {
        try {
            const savedStyles = JSON.parse(saved);
            Object.assign(state.styles, savedStyles);
            
            // 更新UI
            elements.fontSize.value = state.styles.fontSize;
            elements.fontColor.value = state.styles.fontColor;
            elements.fontColorText.value = state.styles.fontColor;
            elements.subtitlePadding.value = state.styles.subtitlePadding;
            elements.lineHeight.value = state.styles.lineHeight;
            
            // 对齐方式
            document.querySelectorAll('.btn-toggle').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.align === state.styles.textAlign) {
                    btn.classList.add('active');
                }
            });
            
            // 描边
            elements.enableStroke.checked = state.styles.stroke.enabled;
            elements.strokeOptions.style.display = state.styles.stroke.enabled ? 'block' : 'none';
            elements.strokeWidth.value = state.styles.stroke.width;
            elements.strokeColor.value = state.styles.stroke.color;
            elements.strokeColorText.value = state.styles.stroke.color;
            
            // 阴影
            elements.enableShadow.checked = state.styles.shadow.enabled;
            elements.shadowOptions.style.display = state.styles.shadow.enabled ? 'block' : 'none';
            elements.shadowBlur.value = state.styles.shadow.blur;
            elements.shadowColor.value = state.styles.shadow.color;
            elements.shadowColorText.value = state.styles.shadow.color;
            
            // 背景
            elements.enableBackground.checked = state.styles.background.enabled;
            elements.backgroundOptions.style.display = state.styles.background.enabled ? 'block' : 'none';
            elements.backgroundOpacity.value = state.styles.background.opacity;
            
            updateStyleDisplays();
            updateStrokeDisplay();
            updateShadowDisplay();
            updateBackgroundDisplay();
        } catch (e) {
            console.error('Failed to load saved styles:', e);
        }
    }
}

// 窗口大小改变时重新渲染
window.addEventListener('resize', () => {
    if (state.image && state.subtitles.length > 0) {
        setTimeout(renderPreview, 100);
    }
});

// 启动应用
init();

