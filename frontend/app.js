// ABI mínima necessária para interagir com o contrato ArenaCoin
const ARENA_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function MAX_SUPPLY() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function owner() view returns (address)",
  "function isBlacklisted(address account) view returns (bool)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function burn(uint256 value)",
  "function mint(address to, uint256 amount)",
  "function addToBlacklist(address account)",
  "function removeFromBlacklist(address account)"
];

const SEPOLIA_CHAIN_ID = 11155111n;

let provider = null;
let signer = null;
let userAddress = null;
let contract = null;
let tokenDecimals = 18;

// Elementos da interface
const connectBtn = document.getElementById("connectBtn");
const networkBadge = document.getElementById("networkBadge");
const contractInput = document.getElementById("contractAddress");
const loadContractBtn = document.getElementById("loadContractBtn");
const etherscanLink = document.getElementById("etherscanLink");
const statusAlert = document.getElementById("statusAlert");
const txLog = document.getElementById("txLog");

const userBalanceEl = document.getElementById("userBalance");
const userAddressShortEl = document.getElementById("userAddressShort");
const totalSupplyEl = document.getElementById("totalSupply");
const maxSupplyEl = document.getElementById("maxSupply");
const blacklistStatusEl = document.getElementById("blacklistStatus");
const ownerBadgeEl = document.getElementById("ownerBadge");

// Restaura endereço salvo no navegador ou usa o contrato implantado na Sepolia
const DEFAULT_CONTRACT = "0xE099E67418f2A62F6F00F221Fa4C87aaB4f5D28C";
const savedContract = localStorage.getItem("arena_contract_address");
contractInput.value = savedContract || DEFAULT_CONTRACT;

function showAlert(message, type = "info") {
  statusAlert.textContent = message;
  statusAlert.className = `alert ${type}`;
  statusAlert.classList.remove("hidden");
}

function shortenAddress(addr) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function addTxLog(action, txHash) {
  const emptyItem = txLog.querySelector(".tx-empty");
  if (emptyItem) emptyItem.remove();

  const li = document.createElement("li");
  const time = new Date().toLocaleTimeString("pt-BR");
  li.innerHTML = `
    <span><strong>${action}</strong> • ${time}</span>
    <a href="https://sepolia.etherscan.io/tx/${txHash}" target="_blank">
      ${shortenAddress(txHash)} ↗
    </a>
  `;
  txLog.prepend(li);
}

async function connectWallet() {
  if (!window.ethereum) {
    showAlert("MetaMask não encontrada! Instale a extensão MetaMask para continuar.", "error");
    return;
  }

  try {
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    userAddress = await signer.getAddress();

    const network = await provider.getNetwork();
    updateNetworkBadge(network.chainId);

    connectBtn.textContent = shortenAddress(userAddress);
    userAddressShortEl.textContent = `Carteira: ${shortenAddress(userAddress)}`;
    showAlert("Carteira MetaMask conectada com sucesso!", "success");

    if (contractInput.value.trim()) {
      await loadContract();
    }
  } catch (err) {
    showAlert(`Erro ao conectar MetaMask: ${err.message}`, "error");
  }
}

function updateNetworkBadge(chainId) {
  if (chainId === SEPOLIA_CHAIN_ID) {
    networkBadge.textContent = "Ethereum Sepolia";
    networkBadge.className = "network-badge connected";
  } else {
    networkBadge.textContent = `Rede incorreta (ID: ${chainId}) — Mude para Sepolia`;
    networkBadge.className = "network-badge warning";
  }
}

async function loadContract() {
  const address = contractInput.value.trim();
  if (!ethers.isAddress(address)) {
    showAlert("Endereço de contrato inválido.", "error");
    return;
  }

  if (!signer) {
    showAlert("Conecte sua carteira MetaMask primeiro.", "error");
    return;
  }

  try {
    contract = new ethers.Contract(address, ARENA_ABI, signer);
    localStorage.setItem("arena_contract_address", address);

    etherscanLink.href = `https://sepolia.etherscan.io/address/${address}`;
    etherscanLink.classList.remove("hidden");

    await refreshDashboard();
    showAlert("Contrato ArenaCoin carregado com sucesso!", "success");
  } catch (err) {
    showAlert(`Erro ao carregar contrato: ${err.message}`, "error");
  }
}

async function refreshDashboard() {
  if (!contract || !userAddress) return;

  try {
    tokenDecimals = Number(await contract.decimals());
    const [balance, totalSupply, maxSupply, isBlacklisted, ownerAddr] = await Promise.all([
      contract.balanceOf(userAddress),
      contract.totalSupply(),
      contract.MAX_SUPPLY(),
      contract.isBlacklisted(userAddress),
      contract.owner()
    ]);

    userBalanceEl.textContent = `${Number(ethers.formatUnits(balance, tokenDecimals)).toLocaleString("pt-BR")} ARENA`;
    totalSupplyEl.textContent = `${Number(ethers.formatUnits(totalSupply, tokenDecimals)).toLocaleString("pt-BR")} ARENA`;
    maxSupplyEl.textContent = Number(ethers.formatUnits(maxSupply, tokenDecimals)).toLocaleString("pt-BR");

    blacklistStatusEl.textContent = isBlacklisted ? "🚫 Bloqueada" : "✅ Ativa";
    blacklistStatusEl.style.color = isBlacklisted ? "#ef4444" : "#34d399";

    const isOwner = ownerAddr.toLowerCase() === userAddress.toLowerCase();
    ownerBadgeEl.textContent = isOwner ? "Papel: Administrador (Owner)" : "Papel: Jogador";
  } catch (err) {
    showAlert("Não foi possível ler os dados do contrato. Verifique se você está na rede Sepolia.", "error");
  }
}

async function executeTx(actionLabel, txPromise) {
  if (!contract) {
    showAlert("Carregue o contrato primeiro.", "error");
    return;
  }

  try {
    showAlert(`Enviando transação (${actionLabel})... Confirme na MetaMask.`, "info");
    const tx = await txPromise();
    showAlert("Transação enviada! Aguardando confirmação na blockchain...", "info");
    await tx.wait();
    addTxLog(actionLabel, tx.hash);
    await refreshDashboard();
    showAlert(`${actionLabel} concluído com sucesso!`, "success");
  } catch (err) {
    const reason = err?.reason || err?.shortMessage || err.message;
    showAlert(`Falha em ${actionLabel}: ${reason}`, "error");
  }
}

// Eventos dos botões e formulários
connectBtn.addEventListener("click", connectWallet);
loadContractBtn.addEventListener("click", loadContract);

document.getElementById("transferForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const to = document.getElementById("transferTo").value.trim();
  const amount = document.getElementById("transferAmount").value.trim();
  if (!ethers.isAddress(to)) return showAlert("Endereço de destino inválido.", "error");

  const parsed = ethers.parseUnits(amount, tokenDecimals);
  await executeTx(`Transferência (${amount} ARENA)`, () => contract.transfer(to, parsed));
});

document.getElementById("burnForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const amount = document.getElementById("burnAmount").value.trim();
  const parsed = ethers.parseUnits(amount, tokenDecimals);
  await executeTx(`Queima (${amount} ARENA)`, () => contract.burn(parsed));
});

document.getElementById("mintForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const to = document.getElementById("mintTo").value.trim();
  const amount = document.getElementById("mintAmount").value.trim();
  if (!ethers.isAddress(to)) return showAlert("Endereço destinatário inválido.", "error");

  const parsed = ethers.parseUnits(amount, tokenDecimals);
  await executeTx(`Mint (${amount} ARENA)`, () => contract.mint(to, parsed));
});

document.getElementById("addBlacklistBtn").addEventListener("click", async () => {
  const addr = document.getElementById("blacklistAddr").value.trim();
  if (!ethers.isAddress(addr)) return showAlert("Endereço inválido.", "error");
  await executeTx("Adicionar à Blacklist", () => contract.addToBlacklist(addr));
});

document.getElementById("removeBlacklistBtn").addEventListener("click", async () => {
  const addr = document.getElementById("blacklistAddr").value.trim();
  if (!ethers.isAddress(addr)) return showAlert("Endereço inválido.", "error");
  await executeTx("Remover da Blacklist", () => contract.removeFromBlacklist(addr));
});

document.getElementById("checkBlacklistBtn").addEventListener("click", async () => {
  if (!contract) return showAlert("Carregue o contrato primeiro.", "error");
  const addr = document.getElementById("blacklistAddr").value.trim();
  if (!ethers.isAddress(addr)) return showAlert("Endereço inválido.", "error");

  const blocked = await contract.isBlacklisted(addr);
  showAlert(
    blocked
      ? `O endereço ${shortenAddress(addr)} ESTÁ na blacklist.`
      : `O endereço ${shortenAddress(addr)} NÃO está na blacklist.`,
    blocked ? "error" : "success"
  );
});

// Atualiza se o usuário trocar de conta ou rede na MetaMask
if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => connectWallet());
  window.ethereum.on("chainChanged", () => window.location.reload());
}
