// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "./IExerciceSolution.sol";

/**
 * ERC721 "animaux" pour le workshop erc721-101.
 * Compatible OpenZeppelin 4.x et 5.x (aucun hook interne n'est surchargé).
 *
 * Le token 1 est minté dans le constructeur et donné à l'Evaluator.
 * Le déployeur est automatiquement breeder (pour pouvoir créer l'animal de ex2b).
 */
contract ExerciceSolution is ERC721Enumerable, IExerciceSolution {
    struct Animal {
        string name;
        bool wings;
        uint256 legs;
        uint256 sex;
        uint256 parent1;
        uint256 parent2;
    }

    struct Offer {
        uint256 price; // 0 = pas d'offre
        address seller; // propriétaire au moment de l'offre
    }

    uint256 private constant REGISTRATION_PRICE = 0.0001 ether;

    uint256 private _nextId = 2; // le token 1 est minté dans le constructeur

    mapping(address => bool) private _breeders;
    mapping(uint256 => Animal) private _animals;

    mapping(uint256 => Offer) private _saleOffers;
    mapping(uint256 => Offer) private _reproOffers;
    mapping(uint256 => address) private _authorizedBreeder;

    constructor(address evaluator) ERC721("Animals", "ANML") {
        _breeders[msg.sender] = true;
        // _mint et non _safeMint : l'Evaluator n'implémente pas onERC721Received
        _mint(evaluator, 1);
    }

    // ───────────────────────── Breeders ─────────────────────────

    function isBreeder(address account) external view override returns (bool) {
        return _breeders[account];
    }

    function registrationPrice() external pure override returns (uint256) {
        return REGISTRATION_PRICE;
    }

    function registerMeAsBreeder() external payable override {
        require(msg.value == REGISTRATION_PRICE, "Wrong registration price");
        _breeders[msg.sender] = true;
    }

    // ───────────────────────── Création / mort ─────────────────────────

    function declareAnimal(
        uint256 sex,
        uint256 legs,
        bool wings,
        string calldata name
    ) external override returns (uint256) {
        require(_breeders[msg.sender], "Not a breeder");
        return _createAnimal(sex, legs, wings, name, 0, 0);
    }

    function getAnimalCharacteristics(
        uint256 animalNumber
    )
        external
        view
        override
        returns (string memory _name, bool _wings, uint256 _legs, uint256 _sex)
    {
        Animal storage a = _animals[animalNumber];
        return (a.name, a.wings, a.legs, a.sex);
    }

    function declareDeadAnimal(uint256 animalNumber) external override {
        require(ownerOf(animalNumber) == msg.sender, "Not the owner");
        _burn(animalNumber);
        delete _animals[animalNumber];
        delete _saleOffers[animalNumber];
        delete _reproOffers[animalNumber];
        delete _authorizedBreeder[animalNumber];
    }

    function tokenOfOwnerByIndex(
        address owner,
        uint256 index
    )
        public
        view
        override(ERC721Enumerable, IExerciceSolution)
        returns (uint256)
    {
        return ERC721Enumerable.tokenOfOwnerByIndex(owner, index);
    }

    // ───────────────────────── Vente ─────────────────────────

    function offerForSale(uint256 animalNumber, uint256 price) external override {
        require(ownerOf(animalNumber) == msg.sender, "Not the owner");
        require(price > 0, "Price must be > 0");
        _saleOffers[animalNumber] = Offer(price, msg.sender);
    }

    function isAnimalForSale(uint256 animalNumber) public view override returns (bool) {
        return _saleOffers[animalNumber].price > 0 && _offerIsValid(_saleOffers[animalNumber], animalNumber);
    }

    function animalPrice(uint256 animalNumber) external view override returns (uint256) {
        return isAnimalForSale(animalNumber) ? _saleOffers[animalNumber].price : 0;
    }

    function buyAnimal(uint256 animalNumber) external payable override {
        require(isAnimalForSale(animalNumber), "Animal not for sale");
        Offer memory offer = _saleOffers[animalNumber];
        require(msg.value >= offer.price, "Not enough ETH");
        require(offer.seller != msg.sender, "Already your animal");

        // Effects avant interactions
        delete _saleOffers[animalNumber];
        delete _reproOffers[animalNumber];
        delete _authorizedBreeder[animalNumber];
        // _transfer et non _safeTransfer : l'Evaluator n'implémente pas onERC721Received
        _transfer(offer.seller, msg.sender, animalNumber);

        _send(offer.seller, offer.price);
        if (msg.value > offer.price) {
            _send(msg.sender, msg.value - offer.price);
        }
    }

    // ───────────────────────── Reproduction ─────────────────────────

    function declareAnimalWithParents(
        uint256 sex,
        uint256 legs,
        bool wings,
        string calldata name,
        uint256 parent1,
        uint256 parent2
    ) external override returns (uint256) {
        // ownerOf revert si le parent n'existe pas
        require(_mayUseAsParent(parent1, msg.sender), "Parent 1 not allowed");
        require(_mayUseAsParent(parent2, msg.sender), "Parent 2 not allowed");

        // L'autorisation de reproduction (payée) est consommée
        if (_authorizedBreeder[parent1] == msg.sender) delete _authorizedBreeder[parent1];
        if (_authorizedBreeder[parent2] == msg.sender) delete _authorizedBreeder[parent2];

        return _createAnimal(sex, legs, wings, name, parent1, parent2);
    }

    function getParents(uint256 animalNumber) external view override returns (uint256, uint256) {
        Animal storage a = _animals[animalNumber];
        return (a.parent1, a.parent2);
    }

    function offerForReproduction(
        uint256 animalNumber,
        uint256 priceOfReproduction
    ) external override returns (uint256) {
        require(ownerOf(animalNumber) == msg.sender, "Not the owner");
        require(priceOfReproduction > 0, "Price must be > 0");
        _reproOffers[animalNumber] = Offer(priceOfReproduction, msg.sender);
        return priceOfReproduction;
    }

    function canReproduce(uint256 animalNumber) public view override returns (bool) {
        return _reproOffers[animalNumber].price > 0 && _offerIsValid(_reproOffers[animalNumber], animalNumber);
    }

    function reproductionPrice(uint256 animalNumber) external view override returns (uint256) {
        return canReproduce(animalNumber) ? _reproOffers[animalNumber].price : 0;
    }

    function authorizedBreederToReproduce(uint256 animalNumber) external view override returns (address) {
        return canReproduce(animalNumber) ? _authorizedBreeder[animalNumber] : address(0);
    }

    function payForReproduction(uint256 animalNumber) external payable override {
        require(canReproduce(animalNumber), "Not offered for reproduction");
        Offer memory offer = _reproOffers[animalNumber];
        require(msg.value >= offer.price, "Not enough ETH");

        _authorizedBreeder[animalNumber] = msg.sender;

        _send(offer.seller, offer.price);
        if (msg.value > offer.price) {
            _send(msg.sender, msg.value - offer.price);
        }
    }

    // ───────────────────────── Interne ─────────────────────────

    function _createAnimal(
        uint256 sex,
        uint256 legs,
        bool wings,
        string calldata name,
        uint256 parent1,
        uint256 parent2
    ) internal returns (uint256 id) {
        id = _nextId++;
        _animals[id] = Animal(name, wings, legs, sex, parent1, parent2);
        // _mint et non _safeMint : l'Evaluator (msg.sender) n'implémente pas onERC721Received
        _mint(msg.sender, id);
    }

    /// Une offre n'est valable que tant que le vendeur est toujours propriétaire
    /// (sinon un transfert classique laisserait une offre périmée).
    function _offerIsValid(Offer storage offer, uint256 animalNumber) internal view returns (bool) {
        return ownerOf(animalNumber) == offer.seller;
    }

    function _mayUseAsParent(uint256 parent, address caller) internal view returns (bool) {
        return
            ownerOf(parent) == caller ||
            (canReproduce(parent) && _authorizedBreeder[parent] == caller);
    }

    function _send(address to, uint256 amount) internal {
        (bool ok, ) = payable(to).call{value: amount}("");
        require(ok, "ETH transfer failed");
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721Enumerable, IERC165) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
