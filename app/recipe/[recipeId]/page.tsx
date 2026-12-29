import { RecipeScreen } from "../../../components/fridge/recipe-screen";

export default async function RecipePage({
  params,
  searchParams,
}: {
  params: Promise<{ recipeId: string }>;
  searchParams: Promise<{ state?: string }>;
}) {
  const { recipeId } = await params;
  const { state } = await searchParams;
  return <RecipeScreen key={`${recipeId}-${state ?? "recipe"}`} recipeId={recipeId} state={state} />;
}
