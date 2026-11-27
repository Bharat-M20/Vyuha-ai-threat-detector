import { predictThreat } from "../services/aiService.js";

async function main() {

    const features = new Array(78).fill(0);

    const prediction = await predictThreat(features);

    console.log(prediction);

}

main();