const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ArenaCoin (ARENA)", function () {
  const INITIAL_SUPPLY = 1_000_000n; // 1 milhão de ARENA
  let arenaCoin;
  let owner;
  let player1;
  let player2;

  beforeEach(async function () {
    [owner, player1, player2] = await ethers.getSigners();
    const ArenaCoin = await ethers.getContractFactory("ArenaCoin");
    arenaCoin = await ArenaCoin.deploy(INITIAL_SUPPLY);
    await arenaCoin.waitForDeployment();
  });

  describe("Implantação (Deploy) e Metadados", function () {
    it("Deve definir nome, símbolo e supply inicial corretos", async function () {
      expect(await arenaCoin.name()).to.equal("ArenaCoin");
      expect(await arenaCoin.symbol()).to.equal("ARENA");

      const expectedSupply = ethers.parseEther("1000000");
      expect(await arenaCoin.totalSupply()).to.equal(expectedSupply);
      expect(await arenaCoin.balanceOf(owner.address)).to.equal(expectedSupply);
    });
  });

  describe("Transferências ERC-20", function () {
    it("Deve transferir tokens entre contas", async function () {
      const amount = ethers.parseEther("500");
      await arenaCoin.transfer(player1.address, amount);
      expect(await arenaCoin.balanceOf(player1.address)).to.equal(amount);

      await arenaCoin.connect(player1).transfer(player2.address, ethers.parseEther("200"));
      expect(await arenaCoin.balanceOf(player1.address)).to.equal(ethers.parseEther("300"));
      expect(await arenaCoin.balanceOf(player2.address)).to.equal(ethers.parseEther("200"));
    });

    it("Deve falhar se o saldo for insuficiente", async function () {
      const amount = ethers.parseEther("10");
      await expect(
        arenaCoin.connect(player1).transfer(player2.address, amount)
      ).to.be.reverted;
    });
  });

  describe("Funcionalidade Extra: Mint", function () {
    it("Owner pode cunhar novos tokens respeitando MAX_SUPPLY", async function () {
      const mintAmount = ethers.parseEther("1000");
      await arenaCoin.mint(player1.address, mintAmount);
      expect(await arenaCoin.balanceOf(player1.address)).to.equal(mintAmount);
    });

    it("Não-owner não pode cunhar tokens", async function () {
      await expect(
        arenaCoin.connect(player1).mint(player1.address, ethers.parseEther("100"))
      ).to.be.reverted;
    });

    it("Não deve permitir cunhar além do MAX_SUPPLY", async function () {
      const tooMuch = ethers.parseEther("9500000"); // 1M + 9.5M > 10M
      await expect(
        arenaCoin.mint(player1.address, tooMuch)
      ).to.be.revertedWith("Excede o limite maximo de supply");
    });
  });

  describe("Funcionalidade Extra: Burn", function () {
    it("Usuário pode queimar seus próprios tokens reduzindo o totalSupply", async function () {
      const transferAmount = ethers.parseEther("500");
      const burnAmount = ethers.parseEther("200");

      await arenaCoin.transfer(player1.address, transferAmount);
      const supplyBefore = await arenaCoin.totalSupply();

      await arenaCoin.connect(player1).burn(burnAmount);

      expect(await arenaCoin.balanceOf(player1.address)).to.equal(ethers.parseEther("300"));
      expect(await arenaCoin.totalSupply()).to.equal(supplyBefore - burnAmount);
    });
  });

  describe("Funcionalidade Extra: Blacklist", function () {
    it("Owner pode adicionar e remover endereço da blacklist", async function () {
      await arenaCoin.addToBlacklist(player1.address);
      expect(await arenaCoin.isBlacklisted(player1.address)).to.equal(true);

      await arenaCoin.removeFromBlacklist(player1.address);
      expect(await arenaCoin.isBlacklisted(player1.address)).to.equal(false);
    });

    it("Endereço na blacklist não pode enviar nem receber tokens", async function () {
      await arenaCoin.transfer(player1.address, ethers.parseEther("100"));
      await arenaCoin.addToBlacklist(player1.address);

      await expect(
        arenaCoin.connect(player1).transfer(player2.address, ethers.parseEther("50"))
      ).to.be.revertedWith("Remetente esta na blacklist");

      await expect(
        arenaCoin.transfer(player1.address, ethers.parseEther("50"))
      ).to.be.revertedWith("Destinatario esta na blacklist");
    });
  });
});
