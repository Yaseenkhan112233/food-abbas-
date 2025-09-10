import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  ChefHat,
  Clock,
  Users,
  Star,
  Search,
  BookOpen,
  Loader2,
} from "lucide-react";
import { generateRecipe } from "../services/recipeService";

const RecipeGenerator = () => {
  const [messages, setMessages] = useState([
    {
      type: "bot",
      text: "Hi there! 👋 What delicious recipe would you like to generate today?",
      timestamp: new Date(),
      showSuggestions: true,
    },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [input, setInput] = useState("");
  // Load saved recipes from localStorage or use default
  const [savedRecipes, setSavedRecipes] = useState(() => {
    const saved = localStorage.getItem('savedRecipes');
    return saved ? JSON.parse(saved) : [
      {
        id: 1,
        name: "Classic Pasta Carbonara",
        ingredients: ["pasta", "eggs", "bacon", "cheese", "pepper"],
        cookTime: "20 mins",
        servings: 4,
        rating: 4.8,
        description: "Creamy, rich pasta with crispy bacon and parmesan cheese",
      },
      {
        id: 2,
        name: "Chicken Stir Fry",
        ingredients: ["chicken", "vegetables", "soy sauce", "garlic", "ginger"],
        cookTime: "15 mins",
        servings: 3,
        rating: 4.6,
        description: "Quick and healthy stir fry with fresh vegetables",
      }
    ];
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [showRecipes, setShowRecipes] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Persist recipes to localStorage when they change
  useEffect(() => {
    localStorage.setItem('savedRecipes', JSON.stringify(savedRecipes));
  }, [savedRecipes]);

  // Generate recipe using OpenAI API
  const generateRecipeFromAI = async (ingredients) => {
    setIsGenerating(true);
    setError(null);
    try {
      const recipe = await generateRecipe(ingredients);
      return recipe;
    } catch (err) {
      setError("Failed to generate recipe. Please try again.");
      console.error(err);
      return {
        name: "Error Generating Recipe",
        ingredients: [],
        cookTime: "N/A",
        servings: 0,
        images: [],
        instructions: "Sorry, we couldn't generate a recipe. Please try again with different ingredients."
      };
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      type: "user",
      text: input,
      timestamp: new Date(),
    };

    // Check for greeting messages
    if (
      input.toLowerCase().includes("hi") ||
      input.toLowerCase().includes("hello") ||
      input.toLowerCase().includes("hey")
    ) {
      const newMessages = [
        ...messages,
        userMessage,
        {
          type: "bot",
          text: "Hello! 😊 What delicious recipe would you like me to generate for you today? I can help you create amazing dishes like biryani, pizza, pasta, curry, and much more!",
          timestamp: new Date(),
          showSuggestions: true,
        },
      ];
      setMessages(newMessages);
    }
    // Check if user is asking for saved recipes
    else if (
      input.toLowerCase().includes("saved") ||
      input.toLowerCase().includes("recipe book")
    ) {
      const newMessages = [
        ...messages,
        userMessage,
        {
          type: "bot",
          text: "Here are your saved recipes! You can also search through them using the recipe panel.",
          timestamp: new Date(),
          showRecipePanel: true,
        },
      ];
      setMessages(newMessages);
      setShowRecipes(true);
    } else {
      // Generate recipe
      const recipe = await generateRecipeFromAI(input);
      const recipeMessage = {
        type: "bot",
        text: "I've created a perfect recipe for you! 🍳",
        timestamp: new Date(),
        recipe: recipe,
      };

      const newMessages = [...messages, userMessage, recipeMessage];
      setMessages(newMessages);
    }
    setInput("");
  };

  const saveRecipe = (recipe) => {
    // Check if recipe already exists
    const exists = savedRecipes.some(r => r.name.toLowerCase() === recipe.name.toLowerCase());
    if (exists) {
      setError("This recipe is already saved!");
      return;
    }

    const newRecipe = {
      ...recipe,
      id: Date.now(),
      rating: 4.5,
      description: recipe.description || `Delicious ${recipe.name} made with fresh ingredients`,
      savedAt: new Date().toISOString()
    };
    const updatedRecipes = [...savedRecipes, newRecipe];
    setSavedRecipes(updatedRecipes);
    localStorage.setItem('savedRecipes', JSON.stringify(updatedRecipes));
    
    // Show success feedback
    setMessages(prev => [...prev, {
      type: "bot",
      text: `Successfully saved "${recipe.name}" to your recipe book!`,
      timestamp: new Date()
    }]);
  };

  const filteredRecipes = savedRecipes.filter(
    (recipe) =>
      recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.ingredients.some((ingredient) =>
        ingredient.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-50 overflow-hidden">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-h-0 w-full">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
          <div className="bg-blue-500 p-2 rounded-lg">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              AI Recipe Generator
            </h1>
            <p className="text-sm text-gray-500">
              Your personal cooking assistant
            </p>
          </div>
          <div className="ml-auto">
            <button
              onClick={() => setShowRecipes(!showRecipes)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Recipe Book
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-0">
          {messages.map((msg, idx) => (
            <div key={idx} className="flex">
              <div
                className={`max-w-[90%] md:max-w-[70%] ${
                  msg.type === "user" ? "ml-auto" : "mr-auto"
                }`}
              >
                <div
                  className={`px-4 py-3 rounded-2xl shadow-sm ${
                    msg.type === "bot"
                      ? "bg-white border border-gray-200"
                      : "bg-blue-500 text-white"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.text}</p>

                  {/* Popular Recipe Suggestions */}
                  {msg.showSuggestions && (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                        Popular Recipes
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          { name: "Biryani", emoji: "🍛", keyword: "biryani" },
                          { name: "Pizza", emoji: "🍕", keyword: "pizza" },
                          { name: "Pasta", emoji: "🍝", keyword: "pasta" },
                          { name: "Curry", emoji: "🍛", keyword: "curry" },
                          { name: "Tacos", emoji: "🌮", keyword: "tacos" },
                          { name: "Sushi", emoji: "🍣", keyword: "sushi" },
                        ].map((suggestion, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              setInput(suggestion.keyword);
                              setTimeout(() => handleSend(), 100);
                            }}
                            className="flex items-center gap-2 p-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-left"
                          >
                            <span className="text-lg">{suggestion.emoji}</span>
                            <span className="text-sm font-medium text-gray-700">
                              {suggestion.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.recipe && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {msg.recipe.name}
                        </h3>
                        <button
                          onClick={() => saveRecipe(msg.recipe)}
                          className="px-3 py-1 bg-blue-500 text-white text-xs rounded-full hover:bg-blue-600 transition-colors"
                        >
                          Save Recipe
                        </button>
                      </div>

                      {/* Recipe Image */}
                      {msg.recipe.image && (
                        <div className="mb-4">
                          <img
                            src={msg.recipe.image}
                            alt={msg.recipe.name}
                            className="w-full h-48 sm:h-64 object-cover rounded-lg shadow-sm hover:shadow-md transition-shadow"
                            onError={(e) => {
                              e.target.src =
                                "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=512&h=512&fit=crop";
                            }}
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {msg.recipe.cookTime}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {msg.recipe.servings} servings
                        </div>
                      </div>

                      <div className="mb-3">
                        <h4 className="font-medium text-gray-700 mb-2">
                          Ingredients:
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {msg.recipe.ingredients.map((ingredient, i) => (
                            <span
                              key={i}
                              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                            >
                              {ingredient}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-700 mb-2">
                          Instructions:
                        </h4>
                        <p className="text-sm text-gray-600 whitespace-pre-line">
                          {msg.recipe.instructions}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1 px-2">
                  <span className="text-xs text-gray-400">
                    {msg.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 p-3 md:p-4 flex-shrink-0">
          <div className="flex items-center gap-2 md:gap-3 w-full max-w-4xl mx-auto">
            <div className="flex-1 relative">
              <input
                className="w-full border border-gray-300 rounded-full px-4 md:px-6 py-2 md:py-3 pr-10 md:pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask for recipes, ingredients, or cooking tips..."
              />
            </div>
              <button
                className={`bg-blue-500 hover:bg-blue-600 text-white p-2 md:p-3 rounded-full transition-colors shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${
                  isGenerating ? "opacity-50" : ""
                }`}
              onClick={handleSend}
              disabled={!input.trim() || isGenerating}
            >
              {isGenerating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          {error && (
            <div className="mt-2 text-red-500 text-sm text-center">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Recipe Panel */}
      {showRecipes && (
        <div className="fixed inset-0 z-50 md:relative md:w-80 bg-white border-l border-gray-200 flex flex-col">
          {/* Mobile close button */}
          <div className="md:hidden p-4 border-b border-gray-200 flex justify-end">
            <button 
              onClick={() => setShowRecipes(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">
              Saved Recipes
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search recipes..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredRecipes.map((recipe) => (
              <div
                key={recipe.id}
                className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-medium text-gray-800 text-sm">
                      {recipe.name}
                    </h3>
                    {recipe.savedAt && (
                      <p className="text-xs text-gray-400">
                        Saved on {new Date(recipe.savedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-current" />
                    <span className="text-xs text-gray-600">
                      {recipe.rating}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-gray-600 mb-2">
                  {recipe.description}
                </p>

                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {recipe.cookTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {recipe.servings} servings
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 mb-2">
                  {recipe.ingredients.slice(0, 3).map((ingredient, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                    >
                      {ingredient}
                    </span>
                  ))}
                  {recipe.ingredients.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      +{recipe.ingredients.length - 3} more
                    </span>
                  )}
                </div>

                <button 
                  onClick={() => {
                    setMessages(prev => [...prev, {
                      type: "bot",
                      text: `Here's your saved recipe for ${recipe.name}`,
                      recipe: recipe,
                      timestamp: new Date()
                    }]);
                    setShowRecipes(false);
                  }}
                  className="text-xs text-blue-500 hover:text-blue-700"
                >
                  View Recipe
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeGenerator;
