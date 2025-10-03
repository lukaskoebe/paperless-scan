import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

type CategorySelectorProps = {
  onCategorySelect: (category: string | null) => void;
};

const CATEGORIES = [
  {
    value: null,
    label: "Any Category",
    description: "Random words from any topic",
  },
  {
    value: "animals",
    label: "Animals",
    description: "Creatures from around the world",
  },
  {
    value: "food",
    label: "Food",
    description: "Delicious dishes and ingredients",
  },
  {
    value: "technology",
    label: "Technology",
    description: "Modern tech and gadgets",
  },
  {
    value: "sports",
    label: "Sports",
    description: "Games, activities, and athletics",
  },
  { value: "movies", label: "Movies", description: "Films and cinema" },
  {
    value: "science",
    label: "Science",
    description: "Scientific terms and concepts",
  },
  {
    value: "nature",
    label: "Nature",
    description: "Natural world and environment",
  },
  { value: "countries", label: "Countries", description: "Nations and places" },
  {
    value: "professions",
    label: "Professions",
    description: "Jobs and careers",
  },
  {
    value: "hobbies",
    label: "Hobbies",
    description: "Fun activities and pastimes",
  },
];

const CategorySelector = ({ onCategorySelect }: CategorySelectorProps) => {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl md:text-5xl font-bold font-mono text-foreground mb-4">
            🎮 HANGMAN
          </CardTitle>
          <p className="text-lg text-muted-foreground">
            Choose a category to start playing
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((category) => (
              <Card
                key={category.value || "any"}
                className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 border-2 hover:border-primary/50"
                onClick={() => onCategorySelect(category.value)}
              >
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    {category.label}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {category.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-muted-foreground">
              All words are generated using AI for maximum variety and fun! 🤖
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CategorySelector;
