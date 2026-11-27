import axios from "axios";

const AI_ENGINE = "http://127.0.0.1:8000";

export async function predictThreat(features) {

  try {

    const response = await axios.post(

      `${AI_ENGINE}/predict`,

      {
        features,
      }

    );

    return response.data;

  } catch (error) {

    console.error("AI Engine Error:");

    console.error(error.message);

    throw error;

  }

}