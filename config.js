
// Configurações do site
const CONFIG = {
  // Informações do site
  site: {
    title: "NoCode",
    subtitle: "E-mail Temporário",
    description: "Gerador de e-mail temporário seguro e anônimo.",
    favicon: "https://cdn.discordapp.com/attachments/1388605910397751416/1389091336929411174/1751255570584.png?ex=68635b9e&is=68620a1e&hm=113370b605d758eddc24134e0367b0601f49c5d995bcd30072cfb1fce09d8ed8&",
    logo: "https://cdn.discordapp.com/attachments/1388605910397751416/1389091336929411174/1751255570584.png?ex=68635b9e&is=68620a1e&hm=113370b605d758eddc24134e0367b0601f49c5d995bcd30072cfb1fce09d8ed8&"
  },

  // Cores do tema
  colors: {
    primary: "#4285f4",
    primaryDark: "#1a73e8",
    secondary: "#2f3349",
    background: "#1a1a1a",
    surface: "#2a2a2a",
    surfaceLight: "#3a3a3a",
    surfaceDark: "#202020",
    text: "#ffffff",
    textSecondary: "#b3b3b3",
    textMuted: "#888888",
    success: "#34a853",
    error: "#ea4335",
    warning: "#fbbc04",
    accent: "#ff6b6b",
    headerBg: "#2a2a2a",
    emailBg: "#3a3a3a",
    buttonBg: "#4285f4"
  },

  // Textos da interface
  text: {
    generateButton: "Gerar Novo",
    copyButton: "Copiar",
    qrCodeButton: "QR",
    editButton: "Editar",
    refreshButton: "🔄",
    inputPlaceholder: "Digite um e-mail personalizado",
    domainSuffix: "@firemail.com.br",
    inboxTitle: "Inbox",
    emptyInboxTitle: "Nenhuma mensagem",
    emptyInboxDesc: "Aguardando novas mensagens...",
    chromeExtension: "On-line.",
    footerText: "@ Mystic NoCode todos os direitos reservados"
  },

  // Configurações da API (usando endpoints diretos conforme documentação)
  api: {
    baseUrl: "https://firemail.com.br/api",
    endpoints: {
      create: "/email/create",
      check: "/email/check",
      message: "/email/message"
    }
  },

  // Configurações de funcionalidade
  features: {
    autoRefresh: true,
    refreshInterval: 30000, // 30 segundos
    showQRCode: true,
    showHistory: true,
    showShare: true,
    darkMode: true
  },

  // Ícones (podem ser emojis ou classes CSS)
  icons: {
    fire: "🔥",
    email: "📧",
    inbox: "📬",
    copy: "📋",
    qr: "📱",
    share: "📤",
    refresh: "🔄",
    random: "🎲",
    history: "📚",
    autoDestroy: "⏰",
    recovery: "🔄",
    empty: "📭"
  }
};

// Exportar configuração para uso global
window.CONFIG = CONFIG;
