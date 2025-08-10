
// Variáveis globais
let currentEmailName = '';
let currentMessages = [];
let isDarkMode = true;
let emailHistory = [];

// Constantes para localStorage
const STORAGE_KEY = 'firemail_history';
const MAX_HISTORY_ITEMS = 10;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Aplicar configurações do config.js
    applyConfig();
    
    // Configurar tema
    setTheme(isDarkMode);
    
    // Carregar histórico do localStorage
    loadHistory();
    
    // Auto-refresh se habilitado (conforme documentação da API)
    if (CONFIG.features.autoRefresh) {
        setInterval(() => {
            if (currentEmailName) {
                console.log(`Auto-verificando mensagens para: ${currentEmailName}@firemail.com.br`);
                checkMessages();
            }
        }, CONFIG.features.refreshInterval);
    }
}

function applyConfig() {
    // Aplicar textos configuráveis
    document.getElementById('pageTitle').textContent = `${CONFIG.site.title} - ${CONFIG.site.subtitle}`;
    document.getElementById('siteTitle').textContent = CONFIG.site.title;
    
    // Aplicar logo
    const logoImage = document.getElementById('logoImage');
    logoImage.src = CONFIG.site.logo;
    
    // Aplicar textos dos elementos
    document.getElementById('emailInput').placeholder = CONFIG.text.inputPlaceholder;
    document.getElementById('inboxTitle').textContent = CONFIG.text.inboxTitle;
    document.getElementById('emptyInboxTitle').textContent = CONFIG.text.emptyInboxTitle;
    document.getElementById('emptyInboxDesc').textContent = CONFIG.text.emptyInboxDesc;
    document.getElementById('chromeExtensionText').textContent = CONFIG.text.chromeExtension;
    document.getElementById('footerText').textContent = CONFIG.text.footerText;
    
    // Aplicar domain suffix
    document.getElementById('domainDisplay').textContent = CONFIG.text.domainSuffix;
    
    // Aplicar cores CSS
    applyThemeColors();
    
    // Gerar email inicial
    generateRandom();
}

function applyThemeColors() {
    const root = document.documentElement;
    Object.entries(CONFIG.colors).forEach(([key, value]) => {
        const cssVar = '--' + key.replace(/([A-Z])/g, '-$1').toLowerCase();
        root.style.setProperty(cssVar, value);
    });
}

function setTheme(dark) {
    isDarkMode = dark;
    document.body.setAttribute('data-theme', dark ? 'dark' : 'light');
    
    // Ajustar cores para tema claro se necessário
    if (!dark) {
        const root = document.documentElement;
        root.style.setProperty('--background', '#ffffff');
        root.style.setProperty('--surface', '#f8f9fa');
        root.style.setProperty('--surface-light', '#e9ecef');
        root.style.setProperty('--text', '#333333');
        root.style.setProperty('--text-secondary', '#666666');
        root.style.setProperty('--text-muted', '#999999');
    } else {
        applyThemeColors();
    }
}

function toggleTheme() {
    setTheme(!isDarkMode);
}

function toggleMenu() {
    // Implementar menu mobile se necessário
    showToast('Menu em desenvolvimento!');
}

function toggleEmailOptions() {
    const options = document.getElementById('emailOptions');
    options.classList.toggle('active');
}

async function createEmail() {
    const input = document.getElementById('emailInput');
    const emailName = input.value.trim();
    
    if (emailName) {
        await createCustomEmail();
    } else {
        await generateRandom();
    }
}

async function createCustomEmail() {
    const emailNameInput = document.getElementById('emailInput');
    
    const emailName = emailNameInput.value.trim();
    if (!emailName) {
        showToast('Por favor, digite um nome para o e-mail.');
        return;
    }
    
    try {
        const response = await fetch(CONFIG.api.baseUrl + CONFIG.api.endpoints.create, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: emailName })
        });
        
        if (!response.ok) {
            throw new Error(`Erro ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.data && data.data.email) {
            showEmailResult(data.data.email);
            await checkMessages();
        } else {
            throw new Error('Resposta inválida da API');
        }
        
    } catch (error) {
        showToast(`Erro ao criar e-mail: ${error.message}`);
    }
}

async function generateRandom() {
    try {
        const response = await fetch(CONFIG.api.baseUrl + CONFIG.api.endpoints.create, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        
        if (!response.ok) {
            throw new Error(`Erro ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.data && data.data.email) {
            showEmailResult(data.data.email);
            await checkMessages();
        } else {
            throw new Error('Resposta inválida da API');
        }
        
    } catch (error) {
        showToast(`Erro ao gerar e-mail: ${error.message}`);
    }
}

function showEmailResult(email) {
    const emailNameEl = document.getElementById('emailName');
    const emailInput = document.getElementById('emailInput');
    
    currentEmailName = email.split('@')[0];
    emailNameEl.textContent = currentEmailName;
    emailInput.value = currentEmailName;
    
    // Salvar no histórico
    saveToHistory(email);
    
    // Fechar opções se estiverem abertas
    document.getElementById('emailOptions').classList.remove('active');
    
    showToast('E-mail criado com sucesso!');
}



async function checkMessages() {
    const messagesDiv = document.getElementById('messagesContainer');
    
    if (!currentEmailName) {
        showError(messagesDiv, 'Nenhum e-mail criado ainda!');
        return;
    }
    
    messagesDiv.innerHTML = '<div class="loading">Verificando mensagens...</div>';
    
    try {
        console.log(`Verificando mensagens para: ${currentEmailName}@firemail.com.br`);
        
        const response = await fetch(`https://firemail.com.br/api/email/check/${currentEmailName}`);
        
        if (!response.ok) {
            throw new Error(`Erro ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Resposta da API:', data);
        
        // Verificar se a API retornou sucesso conforme documentação
        if (data.status === 'success' && data.data) {
            currentMessages = data.data.messages || [];
            const messageCount = data.data.message_count || 0;
            
            console.log(`Total de mensagens: ${messageCount}`);
            
            if (messageCount === 0 || currentMessages.length === 0) {
                messagesDiv.innerHTML = `
                    <div class="empty-inbox">
                        <div class="empty-text">
                            <h3>${CONFIG.text.emptyInboxTitle}</h3>
                            <p>${CONFIG.text.emptyInboxDesc}</p>
                            <p style="margin-top: 10px; color: var(--primary);">Envie um e-mail para: <strong>${currentEmailName}@firemail.com.br</strong></p>
                        </div>
                    </div>
                `;
            } else {
                displayMessages(currentMessages);
            }
        } else {
            console.error('Estrutura de resposta inesperada:', data);
            messagesDiv.innerHTML = `
                <div class="empty-inbox">
                    <div class="empty-text">
                        <h3>${CONFIG.text.emptyInboxTitle}</h3>
                        <p>${CONFIG.text.emptyInboxDesc}</p>
                        <p style="margin-top: 10px; color: var(--primary);">Envie um e-mail para: <strong>${currentEmailName}@firemail.com.br</strong></p>
                    </div>
                </div>
            `;
        }
        
    } catch (error) {
        console.error('Erro ao verificar mensagens:', error);
        showError(messagesDiv, `Erro ao verificar mensagens: ${error.message}`);
    }
}

function displayMessages(messages) {
    const messagesDiv = document.getElementById('messagesContainer');
    
    let messagesHtml = '';
    
    messages.forEach((message) => {
        // Usar estrutura exata da documentação da API
        const fromEmail = message.from?.email || 'Desconhecido';
        const fromName = message.from?.name || '';
        const messageId = message.id;
        const subject = message.subject || 'Sem assunto';
        const displayName = fromName ? `${fromName} <${fromEmail}>` : fromEmail;
        
        console.log(`Mensagem ${messageId} de ${displayName}: ${subject}`);
        
        messagesHtml += `
            <div class="message-item" onclick="readMessage('${currentEmailName}', '${messageId}')">
                <div class="message-info">
                    <div class="message-from">${displayName}</div>
                    <div class="message-subject">${subject}</div>
                </div>
                <div class="message-time">${formatTime(message.date)}</div>
            </div>
        `;
    });
    
    messagesDiv.innerHTML = messagesHtml;
}

async function readMessage(emailName, messageId) {
    const modal = document.getElementById('messageModal');
    const detailsDiv = document.getElementById('messageDetails');
    
    modal.style.display = 'block';
    detailsDiv.innerHTML = '<div class="loading">Carregando detalhes da mensagem...</div>';
    
    try {
        console.log(`Buscando mensagem ${messageId} para ${emailName}`);
        
        const response = await fetch(`https://firemail.com.br/api/email/message/${emailName}/${messageId}`);
        
        if (!response.ok) {
            throw new Error(`Erro ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('Detalhes da mensagem:', data);
        
        // Usar estrutura exata da documentação da API
        if (data.status === 'success' && data.data) {
            const message = data.data;
            
            const fromEmail = message.from?.email || 'Desconhecido';
            const fromName = message.from?.name || '';
            const displayName = fromName ? `${fromName} <${fromEmail}>` : fromEmail;
            const toEmail = `${emailName}@firemail.com.br`;
            
            detailsDiv.innerHTML = `
                <div class="success">
                    <h3>📧 Detalhes da Mensagem</h3>
                    <div style="margin: 20px 0; padding: 15px; background: var(--background); border-radius: 8px;">
                        <p><strong>De:</strong> ${displayName}</p>
                        <p><strong>Para:</strong> ${toEmail}</p>
                        <p><strong>Assunto:</strong> ${message.subject || 'Sem assunto'}</p>
                        <p><strong>Data:</strong> ${formatDate(message.date)}</p>
                        <p><strong>ID:</strong> ${message.id}</p>
                    </div>
                    <hr style="margin: 20px 0; border: 1px solid var(--surface-light);">
                    <div style="background: var(--surface); padding: 20px; border-radius: 8px; max-height: 400px; overflow-y: auto;">
                        <strong>Conteúdo:</strong><br><br>
                        <div style="white-space: pre-wrap; line-height: 1.6;">${message.body || 'Conteúdo não disponível'}</div>
                    </div>
                </div>
            `;
        } else {
            throw new Error('Estrutura de resposta inesperada da API');
        }
        
    } catch (error) {
        console.error('Erro ao carregar mensagem:', error);
        detailsDiv.innerHTML = `
            <div class="error">
                <p><strong>Erro ao carregar mensagem:</strong></p>
                <p>${error.message}</p>
                <p><em>Verifique se o ID da mensagem existe e se a API está funcionando.</em></p>
            </div>
        `;
    }
}

function closeModal() {
    document.getElementById('messageModal').style.display = 'none';
}

// Fechar modal clicando fora
window.onclick = function(event) {
    const modal = document.getElementById('messageModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Funções auxiliares
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('E-mail copiado para a área de transferência!');
    }).catch(() => {
        // Fallback para navegadores mais antigos
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showToast('E-mail copiado!');
    });
}

function copyEmail() {
    const email = currentEmailName ? `${currentEmailName}${CONFIG.text.domainSuffix}` : '';
    if (email) {
        copyToClipboard(email);
    } else {
        showToast('Nenhum e-mail criado ainda!');
    }
}

function shareEmail(email) {
    if (navigator.share) {
        navigator.share({
            title: CONFIG.site.title,
            text: `Meu e-mail temporário: ${email}`,
            url: window.location.href
        });
    } else {
        copyToClipboard(`Meu e-mail temporário: ${email}\n\nVisite: ${window.location.href}`);
        showToast('Informações copiadas para compartilhar!');
    }
}

function showQRCode() {
    const email = currentEmailName ? `${currentEmailName}${CONFIG.text.domainSuffix}` : '';
    if (email) {
        // Implementar QR Code aqui
        showToast('Funcionalidade QR Code em desenvolvimento!');
    } else {
        showToast('Nenhum e-mail criado ainda!');
    }
}

function showHistory() {
    const modal = document.getElementById('messageModal');
    const detailsDiv = document.getElementById('messageDetails');
    
    modal.style.display = 'block';
    
    if (emailHistory.length === 0) {
        detailsDiv.innerHTML = `
            <div class="empty-history">
                <h3>📚 Histórico de E-mails</h3>
                <p style="color: var(--text-secondary); margin: 20px 0;">Nenhum e-mail encontrado no histórico.</p>
                <p style="color: var(--text-muted); font-size: 0.9rem;">Os e-mails criados serão salvos automaticamente aqui.</p>
            </div>
        `;
        return;
    }
    
    let historyHtml = `
        <div class="history-container">
            <h3>📚 Histórico de E-mails</h3>
            <p style="color: var(--text-secondary); margin-bottom: 20px;">Últimos ${emailHistory.length} e-mails criados:</p>
            <div class="history-list">
    `;
    
    emailHistory.forEach((historyItem, index) => {
        const timeAgo = getTimeAgo(historyItem.timestamp);
        historyHtml += `
            <div class="history-item" onclick="useHistoryEmail('${historyItem.email}')">
                <div class="history-email">
                    <span class="email-text">${historyItem.email}</span>
                    <span class="email-time">${timeAgo}</span>
                </div>
                <div class="history-actions">
                    <button onclick="event.stopPropagation(); copyToClipboard('${historyItem.email}')" class="history-btn copy-btn" title="Copiar">
                        📋
                    </button>
                    <button onclick="event.stopPropagation(); removeFromHistory(${index})" class="history-btn remove-btn" title="Remover">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    });
    
    historyHtml += `
            </div>
            <div class="history-footer">
                <button onclick="clearHistory()" class="clear-history-btn">Limpar Histórico</button>
            </div>
        </div>
    `;
    
    detailsDiv.innerHTML = historyHtml;
}

function showError(container, message) {
    container.innerHTML = `<div class="error">${message}</div>`;
}

function showToast(message) {
    // Criar toast notification
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 10000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        toast.style.transform = 'translateX(400px)';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

function formatDate(dateString) {
    if (!dateString) return 'Data não disponível';
    
    try {
        // A API retorna formato "2025-06-05 10:35:00"
        const date = new Date(dateString.replace(' ', 'T')); // Converter para formato ISO
        return date.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    } catch (error) {
        console.error('Erro ao formatar data completa:', error);
        return dateString;
    }
}

function formatTime(dateString) {
    if (!dateString) return '';
    
    try {
        // A API retorna formato "2025-06-05 10:35:00"
        const date = new Date(dateString.replace(' ', 'T')); // Converter para formato ISO
        const now = new Date();
        const diffMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffMinutes < 1) {
            return 'Agora';
        } else if (diffMinutes < 60) {
            return `${diffMinutes}min atrás`;
        } else if (diffMinutes < 1440) { // menos de 24h
            const diffHours = Math.floor(diffMinutes / 60);
            return `${diffHours}h atrás`;
        } else {
            return date.toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    } catch (error) {
        console.error('Erro ao formatar data:', error);
        return dateString;
    }
}

function getPreview(content, maxLength = 100) {
    if (!content) return 'Sem conteúdo';
    const text = content.replace(/<[^>]*>/g, ''); // Remove HTML tags
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

// Funções de gerenciamento de histórico
function loadHistory() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            emailHistory = JSON.parse(saved);
            // Limitar o histórico ao máximo permitido
            if (emailHistory.length > MAX_HISTORY_ITEMS) {
                emailHistory = emailHistory.slice(0, MAX_HISTORY_ITEMS);
                saveHistoryToStorage();
            }
        }
    } catch (error) {
        console.error('Erro ao carregar histórico:', error);
        emailHistory = [];
    }
}

function saveToHistory(email) {
    const historyItem = {
        email: email,
        timestamp: new Date().getTime()
    };
    
    // Remover duplicatas (mesmo e-mail)
    emailHistory = emailHistory.filter(item => item.email !== email);
    
    // Adicionar no início da lista
    emailHistory.unshift(historyItem);
    
    // Limitar o número de itens
    if (emailHistory.length > MAX_HISTORY_ITEMS) {
        emailHistory = emailHistory.slice(0, MAX_HISTORY_ITEMS);
    }
    
    saveHistoryToStorage();
}

function saveHistoryToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(emailHistory));
    } catch (error) {
        console.error('Erro ao salvar histórico:', error);
    }
}

function useHistoryEmail(email) {
    const emailName = email.split('@')[0];
    currentEmailName = emailName;
    
    document.getElementById('emailName').textContent = emailName;
    document.getElementById('emailInput').value = emailName;
    
    closeModal();
    checkMessages();
    showToast('E-mail do histórico carregado!');
}

function removeFromHistory(index) {
    emailHistory.splice(index, 1);
    saveHistoryToStorage();
    showHistory(); // Recarregar a lista
    showToast('E-mail removido do histórico!');
}

function clearHistory() {
    if (confirm('Tem certeza de que deseja limpar todo o histórico?')) {
        emailHistory = [];
        saveHistoryToStorage();
        showHistory(); // Recarregar a lista vazia
        showToast('Histórico limpo com sucesso!');
    }
}

function getTimeAgo(timestamp) {
    const now = new Date().getTime();
    const diffMinutes = Math.floor((now - timestamp) / (1000 * 60));
    
    if (diffMinutes < 1) {
        return 'Agora';
    } else if (diffMinutes < 60) {
        return `${diffMinutes}min atrás`;
    } else if (diffMinutes < 1440) { // menos de 24h
        const diffHours = Math.floor(diffMinutes / 60);
        return `${diffHours}h atrás`;
    } else {
        const diffDays = Math.floor(diffMinutes / 1440);
        return `${diffDays}d atrás`;
    }
}

// Busca de mensagens (se elemento existir)
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const messageItems = document.querySelectorAll('.message-item');
            
            messageItems.forEach(item => {
                const text = item.textContent.toLowerCase();
                item.style.display = text.includes(searchTerm) ? 'block' : 'none';
            });
        });
    }
});
