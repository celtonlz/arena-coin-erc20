// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ArenaCoin (ARENA)
 * @dev Token ERC-20 desenvolvido como moeda virtual de jogo (Token Game).
 * Inclui funcionalidades extras de Mint (cunhagem controlada por Max Supply),
 * Burn (queima de tokens) e Blacklist (bloqueio de contas maliciosas/cheaters).
 */
contract ArenaCoin is ERC20, ERC20Burnable, Ownable {
    /// @notice Supply máximo permitido para evitar inflação ilimitada (10 milhões de ARENA)
    uint256 public constant MAX_SUPPLY = 10_000_000 * 10 ** 18;

    /// @notice Mapeamento de endereços bloqueados (Blacklist anti-cheat)
    mapping(address => bool) public blacklisted;

    /// @notice Eventos para rastreamento no Blockchain Explorer (Etherscan)
    event Blacklisted(address indexed account, address indexed by);
    event Unblacklisted(address indexed account, address indexed by);
    event TokensMinted(address indexed to, uint256 amount);

    /**
     * @dev Inicializa o token com Nome, Símbolo, Dono e Supply Inicial.
     * @param initialSupply Quantidade inicial de tokens (em unidades inteiras, sem decimais).
     */
    constructor(uint256 initialSupply)
        ERC20("ArenaCoin", "ARENA")
        Ownable(msg.sender)
    {
        uint256 initialAmount = initialSupply * 10 ** decimals();
        require(initialAmount <= MAX_SUPPLY, "Supply inicial excede o MAX_SUPPLY");
        _mint(msg.sender, initialAmount);
    }

    /**
     * @notice Permite ao administrador (owner) cunhar novos tokens para recompensas do jogo.
     * @param to Endereço que receberá os novos tokens.
     * @param amount Quantidade de tokens (em wei, com 18 casas decimais).
     */
    function mint(address to, uint256 amount) public onlyOwner {
        require(to != address(0), "Endereco invalido");
        require(!blacklisted[to], "Destinatario esta na blacklist");
        require(totalSupply() + amount <= MAX_SUPPLY, "Excede o limite maximo de supply");
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    /**
     * @notice Adiciona um endereço à blacklist (bloqueia transferências e recebimentos).
     * @param account Endereço a ser bloqueado.
     */
    function addToBlacklist(address account) public onlyOwner {
        require(account != address(0), "Endereco invalido");
        require(account != owner(), "Nao e possivel bloquear o owner");
        require(!blacklisted[account], "Endereco ja esta na blacklist");
        blacklisted[account] = true;
        emit Blacklisted(account, msg.sender);
    }

    /**
     * @notice Remove um endereço da blacklist.
     * @param account Endereço a ser desbloqueado.
     */
    function removeFromBlacklist(address account) public onlyOwner {
        require(blacklisted[account], "Endereco nao esta na blacklist");
        blacklisted[account] = false;
        emit Unblacklisted(account, msg.sender);
    }

    /**
     * @notice Verifica se um endereço está bloqueado.
     * @param account Endereço consultado.
     */
    function isBlacklisted(address account) public view returns (bool) {
        return blacklisted[account];
    }

    /**
     * @dev Hook interno do OpenZeppelin v5 executado em transferências, mints e burns.
     * Garante que endereços na blacklist não possam enviar ou receber tokens.
     */
    function _update(address from, address to, uint256 value) internal override {
        require(!blacklisted[from], "Remetente esta na blacklist");
        require(!blacklisted[to], "Destinatario esta na blacklist");
        super._update(from, to, value);
    }
}
