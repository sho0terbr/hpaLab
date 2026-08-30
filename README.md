# 🎯 HPA Calibration Lab — GATE TITAN II & Polarstar F2

> **Bancada interativa de testes, diagnóstico e calibração de motores HPA de dupla solenoide (*Dual Solenoid Valve*), desenvolvida com base no protocolo oficial da GATE.**

---

## 👨‍💻 Criador & Desenvolvedor
* **Rafael Augusto (sho0terbr)**

---

## 📌 Sobre o Projeto

Este projeto é uma ferramenta web desenvolvida para operadores e armeiros de Airsoft que utilizam o gatilho eletrônico **GATE TITAN II Bluetooth** em motores HPA de dupla solenoide, como o **Polarstar F2**, **Fusion Engine** e **Pulsar D**.

A aplicação guia o usuário passo a passo no processo oficial de calibração recomendado pela GATE, calculando automaticamente médias balísticas, curvas de eficiência, desvios de consistência e gerando a ficha final com os 4 parâmetros exatos para inserção no aplicativo **GATE Control Station (GCS)**.

---

## 🚀 Funcionalidades Principais

* **📊 Registro Completo de Disparos:**
  * Entrada de múltiplos disparos cronografados por tempo de válvula testado.
  * Cálculo em tempo real de:
    * **FPS Médio** ($\bar{x}$)
    * **Variação / Spread** ($\Delta = \text{Máx} - \text{Mín}$)
    * **Desvio Padrão Amostral** ($\sigma$)
    * **Energia em Joules** ($E = \frac{1}{2} \cdot m \cdot v^2$) de acordo com a gramatura da BB selecionada.
* **📈 Gráficos Balísticos Interativos (Chart.js):**
  * Curva de velocidade vs. tempo de abertura de válvula (*Dwell*).
  * Gráfico de dispersão e consistência para pausas.
* **🧠 Diagnóstico Inteligente:**
  * **Detecção do Ponto de Queda (*Drop Point*):** identifica o limiar onde o FPS começa a decair e calcula automaticamente o patamar estável ideal com margem de segurança (**+1 ms**).
  * **Margem de Alimentação do Nozzle:** detecta a ocorrência de tiros secos (*misfeeds*) e sugere o valor seguro (**+2 ms a +3 ms**).
  * **Análise de Vedação Dinâmica:** compara semi-automático e rajadas para verificar vedação do bico contra o *bucking*.
* **📋 Ficha Técnica & Relatório de Configuração:**
  * Resumo consolidado dos 4 parâmetros para o **GCS App**:
    1. `Main Valve Time` (Poppet Dwell)
    2. `Main Valve Pause` (Tempo de Cano / Estabilização)
    3. `Nozzle Valve Time` (Dwell de Alimentação)
    4. `Nozzle Valve Pause` (Tempo de Avanço e Vedação)
  * Modo de impressão e exportação rápida para **PDF**.
* **💾 Persistência & Portabilidade:**
  * **Salvamento Automático:** Todos os dados ficam gravados no `LocalStorage` do navegador.
  * **Exportação JSON:** Faça backup de configurações para diferentes réplicas ou pesos de BB.
  * **Conjunto Demo:** Botão para carregar dados de exemplo com um clique.

---

## 🛠️ Roteiro de Calibração Implementado

```mermaid
flowchart TD
    A["1. Main Valve Time (Poppet)"] -->|Identificar Drop Point + 1ms| B["2. Main Valve Pause"]
    B -->|Menor Spread e Desvio| C["3. Nozzle Valve Time"]
    C -->|Detectar Misfeed + 3ms| D["4. Nozzle Valve Pause"]
    D -->|Estabilidade em Rajada| E["Ficha Final GCS (Configuração Pronta)"]
```

1. **Etapa 1: `Main Valve Time` (Poppet / Disparo)**
   * Inicie em **15 ms** no GCS e ajuste o regulador de pressão até atingir a velocidade desejada.
   * Reduza de 1 em 1 ms registrando 5 disparos por valor até identificar a queda de velocidade.
   * O valor ideal é o último patamar estável + 1 ms.
2. **Etapa 2: `Main Valve Pause` (Estabilização do Fluxo)**
   * Teste intervalos de pausa (1 a 15 ms) buscando a menor dispersão de FPS entre tiros.
3. **Etapa 3: `Nozzle Valve Time` (Alimentação do Magazine)**
   * Inicie com valores altos (20 a 25 ms) e reduza progressivamente até observar falhas de alimentação (*misfeeds*).
   * Adicione **+2 a +3 ms** de margem de segurança.
4. **Etapa 4: `Nozzle Valve Pause` (Vedação no Bucking)**
   * Realize rajadas curtas e ajuste para que o primeiro disparo tenha velocidade idêntica aos subsequentes.

---

## 💻 Tecnologias Utilizadas

* **HTML5 Semântico**
* **CSS3 Moderno** (Variáveis CSS, CSS Grid, Flexbox, layout responsivo e media queries para impressão)
* **JavaScript ES6+** (Cálculos balísticos, manipulação de DOM, LocalStorage API)
* **[Chart.js](https://www.chartjs.org/)** (Renderização gráfica de alta performance via CDN)
* **Google Fonts** (*Chakra Petch*, *Inter* e *JetBrains Mono*)

---

## 📦 Como Executar o Projeto

Não é necessário instalar nenhuma dependência ou servidor de backend.

### Execução Local:
1. Clone este repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/hpa-site.git
   ```
2. Abra a pasta do projeto:
   ```bash
   cd hpa-site
   ```
3. Dê um duplo clique no arquivo `index.html` ou abra pelo seu navegador web favorito.

### Hospedagem Gratuita (GitHub Pages):
1. Acesse o seu repositório no GitHub.
2. Vá em **Settings > Pages**.
3. Em **Branch**, selecione `main` (ou `master`) e a pasta `/ (root)`.
4. Clique em **Save**. O site estará disponível online no link gerado pelo GitHub Pages para você acessar diretamente pelo celular na bancada de tiro.

---

## 📄 Licença e Isenção de Responsabilidade

* Este projeto é um utilitário independente desenvolvido para a comunidade de Airsoft.
* **Marcas Registradas:** *GATE*, *TITAN II*, *GCS*, *Polarstar*, *F2* e *Pulsar* são marcas registradas de seus respectivos fabricantes.
* Sempre utilize óculos de proteção e equipamentos de segurança balística ao realizar testes de cronógrafo.
