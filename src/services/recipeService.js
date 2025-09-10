import axios from 'axios';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export const generateRecipe = async (ingredients) => {
  try {
    const response = await axios.post(
      OPENAI_API_URL,
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a professional chef. Generate a detailed recipe in JSON format based on the provided ingredients. The response must include:
            - name: Recipe name
            - ingredients: Array of ingredients
            - cookTime: Cooking time
            - servings: Number of servings
            - instructions: Step-by-step instructions
            - imageIdeas: Array of 3 image description ideas for this recipe
            
            Return ONLY valid JSON in this exact format:
            {
              "name": "Recipe Name",
              "ingredients": ["ing1", "ing2"],
              "cookTime": "30 mins",
              "servings": 4,
              "instructions": "1. Step one\\n2. Step two",
              "imageIdeas": ["description1", "description2", "description3"]
            }`
          },
          {
            role: 'user',
            content: `Create a recipe using these ingredients: ${ingredients}`
          }
        ],
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Parse the JSON response directly
    const recipeData = JSON.parse(response.data.choices[0].message.content);
    
    // Generate image using OpenAI DALL-E
    const imageResponse = await axios.post(
      'https://api.openai.com/v1/images/generations',
      {
        prompt: `Professional food photography of ${recipeData.name}: ${recipeData.imageIdeas[0]}`,
        n: 1,
        size: "512x512"
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      ...recipeData,
      image: imageResponse.data.data[0].url
    };
  } catch (error) {
    console.error('Error generating recipe:', error);
    console.log('API Key being used:', process.env.OPENAI_API_KEY ? 'Exists' : 'Missing');
    throw error;
  }
};

// Remove the parseRecipeResponse function since we're now getting structured JSON
