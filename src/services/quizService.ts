// Temporarily simplified service during schema migration
export const quizService = {
  async getQuiz(id: string) {
    console.log('Quiz service temporarily disabled during migration');
    return null;
  },
  
  async submitQuizAttempt(quizId: string, answers: any, score: number) {
    console.log('Quiz submission temporarily disabled during migration');
    return null;
  },
  
  async getUserQuizAttempts(userId: string) {
    console.log('Quiz attempts temporarily disabled during migration');
    return [];
  }
};