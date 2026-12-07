# erc721-ux

ERC721 "animals" solution for the Blockchain-101 `erc721-101` workshop (Sepolia).

## Contents
- `contracts/ExerciceSolution.sol`: the ERC721 (breeders, declare/burn animals, sale, reproduction). Compatible with OpenZeppelin 4.x and 5.x.
- `contracts/IExerciceSolution.sol`: the interface required by the evaluators.

## Deploy (Remix, Sepolia)
Constructor argument: the Evaluator address `0xa39ac9c5eF0582f5D0b21770e34c4c54d6e46Fa6` (token 1 is minted to it).

## Order of the exercises
1. `Evaluator.submitExercice(<contract>)`, then `ex1_testERC721()` (before minting any other animal).
2. `ex2a_getAnimalToCreateAttributes()`, `declareAnimal(...)` with the values from `readSex/readLegs/readWings/readName`, `transferFrom` the animal to the Evaluator, then `ex2b_testDeclaredAnimal(id)`.
3. Send some ETH to the Evaluator, then `ex3_testRegisterBreeder()`, `ex4_testDeclareAnimal()`, `ex5_declareDeadAnimal()`.
4. `ex6a_auctionAnimal_offer()`, `offerForSale(id, 0.0001 ether)` on one of your animals, then `ex6b_auctionAnimal_buy(id)`.
5. `Evaluator2`: `submitExercice`, give it two animals, then `ex7a`, `ex7b`, `offerForReproduction` on one of your animals, `ex7c`.
