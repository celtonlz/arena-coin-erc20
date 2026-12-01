# ArenaCoin (ARENA) — Token ERC-20 para Jogos

Projeto desenvolvido para a **Prova Prática 2** da disciplina *Blockchain, Smart Contracts e Web3*.

## Visão Geral
O **ArenaCoin (`ARENA`)** é um token padrão **ERC-20** implantado na rede **Ethereum Sepolia**, projetado como moeda virtual de jogo (*Token Game*) para recompensas de torneios, compra de itens in-game e controle anti-cheat.

### Funcionalidades Implementadas
- **Padrão ERC-20 (OpenZeppelin v5):** `name`, `symbol`, `totalSupply()`, `balanceOf()`, `transfer()`.
- **Mint (`mint`):** Emissão controlada de novos tokens pelo administrador (`onlyOwner`), respeitando o teto de `MAX_SUPPLY` (10.000.000 ARENA).
- **Burn (`burn`):** Queima de tokens pelos próprios jogadores (mecanismo deflacionário / troca por itens in-game).
- **Blacklist (`addToBlacklist`, `removeFromBlacklist`, `isBlacklisted`):** Bloqueio de contas maliciosas/cheaters, impedindo envio e recebimento de tokens.

## Estrutura do Projeto
```text
├── contracts/
│   └── ArenaCoin.sol       # Smart Contract ERC-20
├── frontend/
│   ├── index.html          # Dashboard Web3
│   ├── style.css           # Estilização moderna (tema dark gaming)
│   └── app.js              # Integração MetaMask + ethers.js v6
├── scripts/
│   └── deploy.js           # Script de deploy na Sepolia
├── test/
│   └── ArenaCoin.test.js   # Testes automatizados (Hardhat + Chai)
├── hardhat.config.js       # Configuração do Hardhat
├── .env.example            # Modelo de variáveis de ambiente
└── README.md
```

## Como Executar

### 1. Instalar dependências e rodar testes
```bash
npm install
npx hardhat test
```

### 2. Configurar variáveis de ambiente para Deploy na Sepolia
1. Copie `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Preencha `PRIVATE_KEY` com a chave privada de uma carteira **de testes** na MetaMask com saldo de Sepolia ETH (obtido via faucet).
3. Execute o deploy:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

### 3. Abrir o Frontend Web3
Abra o arquivo `frontend/index.html` com um servidor local (ex: extensão *Live Server* do VS Code ou `npx serve frontend`), conecte a MetaMask na rede **Ethereum Sepolia**, cole o endereço do contrato gerado no deploy e clique em **Carregar Contrato**.

## Dados do Deploy
- **Rede:** Ethereum Sepolia
- **Endereço do Contrato:** `0xE099E67418f2A62F6F00F221Fa4C87aaB4f5D28C`
- **Hash da Transação de Deploy:** `0x4fb34e3579151c039e2e868e7578633598acbe435d5ed8a1c021d7346ddcb20b`
- **Link Etherscan:** https://sepolia.etherscan.io/address/0xE099E67418f2A62F6F00F221Fa4C87aaB4f5D28C
