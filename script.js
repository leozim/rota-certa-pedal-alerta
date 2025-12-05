/**
 * SCRIPT DO MVP - ROTA CERTA / PEDAL ALERTA
 * Focado em SOLID (Single Responsibility) e Clean Code
 */

// --- ESTADO GLOBAL DA APLICAÇÃO ---
const AppState = {
    currentView: 'view-map',
    map: null,
    sosInterval: null
};

// --- DADOS MOCKADOS (Simulação de Backend) ---
const mockAlerts = [
    { id: 1, type: 'buraco', lat: -4.9712, lng: -39.0154, description: 'Buraco profundo na Av. Plácido', time: '10 min atrás' },
    { id: 2, type: 'iluminacao', lat: -4.9680, lng: -39.0200, description: 'Poste queimado próximo à UFC', time: '2h atrás' },
    { id: 3, type: 'acidente', lat: -4.9650, lng: -39.0180, description: 'Colisão carro x bike', time: 'Ontem' }
];

// --- CLASSES CONTROLADORAS ---

class MapController {
    constructor() {
        // Inicializa mapa em Quixadá-CE
        this.map = L.map('map').setView([-4.9700, -39.0160], 14);
        
        // Adiciona camada do OpenStreetMap (Gratuito)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);
    }

    loadMarkers(alerts) {
        const icons = {
            buraco: '🔴',
            iluminacao: '🌑',
            assalto: '⚠️',
            acidente: '🚑'
        };

        alerts.forEach(alert => {
            const marker = L.marker([alert.lat, alert.lng])
                .addTo(this.map)
                .bindPopup(`<b>${icons[alert.type]} ${alert.type.toUpperCase()}</b><br>${alert.description}`);
        });

        // Adiciona uma Rota Segura (Exemplo visual: linha verde)
        const safeRoute = [
            [-4.9730, -39.0140],
            [-4.9710, -39.0150],
            [-4.9690, -39.0160],
            [-4.9680, -39.0200] // Chegando na UFC
        ];
        L.polyline(safeRoute, {color: '#27AE60', weight: 5, opacity: 0.8}).addTo(this.map);
    }
}

class UIController {
    constructor() {
        this.views = document.querySelectorAll('.view');
        this.navBtns = document.querySelectorAll('.nav-btn');
        this.feedContainer = document.getElementById('alerts-list');
    }

    switchView(targetId) {
        // Atualiza Views
        this.views.forEach(view => {
            view.classList.toggle('active', view.id === targetId);
            view.classList.toggle('hidden', view.id !== targetId);
        });

        // Atualiza Botões
        this.navBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.target === targetId);
        });

        // Hack para o mapa renderizar corretamente ao voltar para a tab
        if(targetId === 'view-map' && AppState.map) {
            setTimeout(() => AppState.map.invalidateSize(), 100);
        }
    }

    renderFeed(alerts) {
        this.feedContainer.innerHTML = alerts.map(alert => `
            <div class="alert-card">
                <h4>${this.getIcon(alert.type)} ${alert.type.toUpperCase()}</h4>
                <p>${alert.description}</p>
                <div class="meta">
                    <span><i class="fa-solid fa-location-dot"></i> Ver no mapa</span>
                    <span>${alert.time}</span>
                </div>
            </div>
        `).join('');
    }

    getIcon(type) {
        const icons = { buraco: '🛠️', iluminacao: '💡', assalto: '👮', acidente: '🚑' };
        return icons[type] || '⚠️';
    }
}

class SOSController {
    constructor() {
        this.modal = document.getElementById('modal-sos');
        this.countdownEl = document.querySelector('.countdown');
        this.cancelBtn = document.querySelector('.btn-cancel-sos');
        this.triggerBtn = document.getElementById('btn-sos');
        this.initListeners();
    }

    initListeners() {
        this.triggerBtn.addEventListener('click', () => this.startSequence());
        this.cancelBtn.addEventListener('click', () => this.cancelSequence());
    }

    startSequence() {
        this.modal.classList.remove('hidden');
        let timeLeft = 5;
        this.countdownEl.innerText = timeLeft;
        
        AppState.sosInterval = setInterval(() => {
            timeLeft--;
            this.countdownEl.innerText = timeLeft;
            if(timeLeft <= 0) {
                clearInterval(AppState.sosInterval);
                alert("SINAL DE EMERGÊNCIA ENVIADO PARA FAMÍLIA E SAMU!");
                this.modal.classList.add('hidden');
            }
        }, 1000);
    }

    cancelSequence() {
        clearInterval(AppState.sosInterval);
        this.modal.classList.add('hidden');
        alert("Envio cancelado.");
    }
}

// --- INICIALIZAÇÃO ---

document.addEventListener('DOMContentLoaded', () => {
    // Inicializa Controladores
    const ui = new UIController();
    const mapCtrl = new MapController();
    const sos = new SOSController();
    
    AppState.map = mapCtrl.map; // Guarda referência global

    // Carrega Dados
    mapCtrl.loadMarkers(mockAlerts);
    ui.renderFeed(mockAlerts);

    // Event Listeners de Navegação
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const target = e.currentTarget.dataset.target;
            ui.switchView(target);
        });
    });

    // Modal de Reporte (Lógica Simples)
    window.openReportModal = () => document.getElementById('modal-report').classList.remove('hidden');
    window.closeReportModal = () => document.getElementById('modal-report').classList.add('hidden');

    // Seleção de Tipo de Risco no Modal
    document.querySelectorAll('.risk-option').forEach(opt => {
        opt.addEventListener('click', function() {
            document.querySelectorAll('.risk-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
        });
    });
});