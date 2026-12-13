export class RecipeNotFoundError extends Error {
  public readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable pour l'identifiant "${recipeId}".`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class SimulatedRepositoryError extends Error {
  constructor() {
    super('Erreur simulée lors du chargement des données locales.');
    this.name = 'SimulatedRepositoryError';
  }
}
