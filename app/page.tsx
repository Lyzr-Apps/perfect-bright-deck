'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'
import { FaTrophy, FaFire, FaStar, FaPlay, FaRedo, FaChevronRight, FaCheckCircle, FaTimesCircle } from 'react-icons/fa'

const AGENT_ID = '698dafae9bedf36d52f84670'

const CATEGORIES = [
  { name: 'Science', color: 'bg-blue-500' },
  { name: 'History', color: 'bg-amber-500' },
  { name: 'Sports', color: 'bg-green-500' },
  { name: 'Movies', color: 'bg-purple-500' },
  { name: 'General Knowledge', color: 'bg-pink-500' }
]

const DIFFICULTIES = [
  { name: 'Easy', color: 'bg-emerald-500' },
  { name: 'Medium', color: 'bg-orange-500' },
  { name: 'Hard', color: 'bg-red-500' }
]

interface TriviaQuestion {
  question: string
  options: {
    A: string
    B: string
    C: string
    D: string
  }
  correctAnswer: string
  category: string
  difficulty: string
}

interface TriviaValidation {
  isCorrect: boolean
  explanation: string
  score: number
  streak: number
  feedback: string
}

type GameState = 'welcome' | 'playing' | 'gameOver'

function WelcomeScreen({
  selectedCategory,
  selectedDifficulty,
  highScore,
  onCategorySelect,
  onDifficultySelect,
  onStartGame
}: {
  selectedCategory: string
  selectedDifficulty: string
  highScore: number
  onCategorySelect: (category: string) => void
  onDifficultySelect: (difficulty: string) => void
  onStartGame: () => void
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FaTrophy className="text-4xl text-yellow-500" />
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Trivia Challenge
            </CardTitle>
            <FaTrophy className="text-4xl text-yellow-500" />
          </div>
          <CardDescription className="text-base">
            Test your knowledge across multiple categories and difficulties!
          </CardDescription>
          {highScore > 0 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <FaStar className="text-yellow-500" />
              <span className="text-sm font-semibold text-muted-foreground">
                High Score: {highScore}
              </span>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3 text-sm text-muted-foreground">Select Category</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat.name}
                  variant={selectedCategory === cat.name ? 'default' : 'outline'}
                  className={`h-auto py-3 ${
                    selectedCategory === cat.name
                      ? `${cat.color} text-white hover:opacity-90`
                      : ''
                  }`}
                  onClick={() => onCategorySelect(cat.name)}
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3 text-sm text-muted-foreground">Select Difficulty</h3>
            <div className="grid grid-cols-3 gap-3">
              {DIFFICULTIES.map((diff) => (
                <Button
                  key={diff.name}
                  variant={selectedDifficulty === diff.name ? 'default' : 'outline'}
                  className={`h-auto py-3 ${
                    selectedDifficulty === diff.name
                      ? `${diff.color} text-white hover:opacity-90`
                      : ''
                  }`}
                  onClick={() => onDifficultySelect(diff.name)}
                >
                  {diff.name}
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={onStartGame}
            disabled={!selectedCategory || !selectedDifficulty}
            className="w-full h-14 text-lg bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
          >
            <FaPlay className="mr-2" />
            Start Game
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function GameScreen({
  question,
  selectedAnswer,
  validation,
  score,
  streak,
  questionCount,
  isLoading,
  showValidation,
  onAnswerSelect,
  onNextQuestion,
  onEndGame
}: {
  question: TriviaQuestion | null
  selectedAnswer: string
  validation: TriviaValidation | null
  score: number
  streak: number
  questionCount: number
  isLoading: boolean
  showValidation: boolean
  onAnswerSelect: (answer: string) => void
  onNextQuestion: () => void
  onEndGame: () => void
}) {
  const getOptionStyle = (optionKey: string) => {
    if (!showValidation || !validation) {
      return selectedAnswer === optionKey
        ? 'border-indigo-500 bg-indigo-50'
        : 'border-border hover:border-indigo-300 hover:bg-indigo-50/50'
    }

    if (optionKey === question?.correctAnswer) {
      return 'border-green-500 bg-green-50'
    }

    if (optionKey === selectedAnswer && !validation.isCorrect) {
      return 'border-red-500 bg-red-50'
    }

    return 'border-border opacity-50'
  }

  const getOptionIcon = (optionKey: string) => {
    if (!showValidation || !validation) return null

    if (optionKey === question?.correctAnswer) {
      return <FaCheckCircle className="text-green-500 text-xl" />
    }

    if (optionKey === selectedAnswer && !validation.isCorrect) {
      return <FaTimesCircle className="text-red-500 text-xl" />
    }

    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header with Stats */}
        <Card className="shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="text-sm px-3 py-1">
                  Question #{questionCount}
                </Badge>
                {question && (
                  <>
                    <Badge className={`${CATEGORIES.find(c => c.name === question.category)?.color ?? 'bg-gray-500'} text-white`}>
                      {question.category}
                    </Badge>
                    <Badge className={`${DIFFICULTIES.find(d => d.name === question.difficulty)?.color ?? 'bg-gray-500'} text-white`}>
                      {question.difficulty}
                    </Badge>
                  </>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <FaTrophy className="text-yellow-500" />
                  <span className="font-bold text-lg">{score}</span>
                </div>
                {streak > 0 && (
                  <div className="flex items-center gap-2">
                    <FaFire className="text-orange-500" />
                    <span className="font-bold text-lg">{streak}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Question Card */}
        <Card className="shadow-xl">
          <CardHeader>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
              </div>
            ) : question ? (
              <CardTitle className="text-2xl leading-relaxed">
                {question.question}
              </CardTitle>
            ) : (
              <CardTitle className="text-xl text-muted-foreground">
                Loading question...
              </CardTitle>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {question && !isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['A', 'B', 'C', 'D'] as const).map((optionKey) => (
                  <button
                    key={optionKey}
                    onClick={() => onAnswerSelect(optionKey)}
                    disabled={showValidation || isLoading}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${getOptionStyle(
                      optionKey
                    )} disabled:cursor-not-allowed`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="font-semibold text-sm text-muted-foreground mb-1">
                          {optionKey}
                        </div>
                        <div className="text-base">{question.options[optionKey]}</div>
                      </div>
                      {getOptionIcon(optionKey)}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Validation Feedback */}
            {showValidation && validation && (
              <div className="space-y-4 pt-4 border-t">
                <div
                  className={`p-4 rounded-lg ${
                    validation.isCorrect
                      ? 'bg-green-50 border border-green-200'
                      : 'bg-red-50 border border-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {validation.isCorrect ? (
                      <FaCheckCircle className="text-green-500 text-xl" />
                    ) : (
                      <FaTimesCircle className="text-red-500 text-xl" />
                    )}
                    <span className="font-semibold text-lg">
                      {validation.isCorrect ? 'Correct!' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{validation.feedback}</p>
                  <div className="bg-white/50 p-3 rounded">
                    <p className="text-sm font-medium mb-1">Explanation:</p>
                    <p className="text-sm">{validation.explanation}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={onNextQuestion}
                    className="flex-1 bg-indigo-500 hover:bg-indigo-600"
                  >
                    <FaChevronRight className="mr-2" />
                    Next Question
                  </Button>
                  <Button onClick={onEndGame} variant="outline">
                    End Game
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* End Game Button (when not showing validation) */}
        {!showValidation && !isLoading && (
          <div className="flex justify-center">
            <Button onClick={onEndGame} variant="outline" size="sm">
              End Game
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function GameOverScreen({
  finalScore,
  questionCount,
  bestStreak,
  highScore,
  isNewHighScore,
  onPlayAgain
}: {
  finalScore: number
  questionCount: number
  bestStreak: number
  highScore: number
  isNewHighScore: boolean
  onPlayAgain: () => void
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center space-y-4">
          {isNewHighScore && (
            <div className="flex items-center justify-center gap-2 animate-pulse">
              <FaStar className="text-yellow-400 text-3xl" />
              <span className="text-yellow-400 font-bold text-xl">NEW HIGH SCORE!</span>
              <FaStar className="text-yellow-400 text-3xl" />
            </div>
          )}
          <div className="flex items-center justify-center">
            <FaTrophy className="text-6xl text-yellow-400" />
          </div>
          <CardTitle className="text-4xl font-bold">Game Over!</CardTitle>
          <CardDescription className="text-lg">
            Great job! Here&apos;s how you performed:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-lg">
              <CardContent className="p-6 text-center">
                <FaTrophy className="text-4xl mx-auto mb-2 opacity-80" />
                <div className="text-3xl font-bold mb-1">{finalScore}</div>
                <div className="text-sm opacity-90">Final Score</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg">
              <CardContent className="p-6 text-center">
                <FaCheckCircle className="text-4xl mx-auto mb-2 opacity-80" />
                <div className="text-3xl font-bold mb-1">{questionCount}</div>
                <div className="text-sm opacity-90">Questions Answered</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg">
              <CardContent className="p-6 text-center">
                <FaFire className="text-4xl mx-auto mb-2 opacity-80" />
                <div className="text-3xl font-bold mb-1">{bestStreak}</div>
                <div className="text-sm opacity-90">Best Streak</div>
              </CardContent>
            </Card>
          </div>

          <div className="bg-muted p-4 rounded-lg text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <FaStar className="text-yellow-500" />
              <span className="font-semibold">High Score</span>
            </div>
            <div className="text-2xl font-bold text-indigo-600">{highScore}</div>
          </div>

          <Button
            onClick={onPlayAgain}
            className="w-full h-14 text-lg bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
          >
            <FaRedo className="mr-2" />
            Play Again
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>('welcome')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [currentQuestion, setCurrentQuestion] = useState<TriviaQuestion | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [validation, setValidation] = useState<TriviaValidation | null>(null)
  const [showValidation, setShowValidation] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [questionCount, setQuestionCount] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Load high score from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem('triviaHighScore')
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10))
    }
  }, [])

  // Save high score to localStorage
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem('triviaHighScore', score.toString())
    }
  }, [score, highScore])

  const generateQuestion = async () => {
    setIsLoading(true)
    setError('')

    try {
      const message = JSON.stringify({
        mode: 'generate',
        category: selectedCategory,
        difficulty: selectedDifficulty
      })

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const agentData = result?.response?.result

        if (agentData?.question) {
          const question: TriviaQuestion = {
            question: agentData.question ?? 'Question not available',
            options: {
              A: agentData.options?.A ?? 'Option A',
              B: agentData.options?.B ?? 'Option B',
              C: agentData.options?.C ?? 'Option C',
              D: agentData.options?.D ?? 'Option D'
            },
            correctAnswer: agentData.correctAnswer ?? 'A',
            category: agentData.category ?? selectedCategory,
            difficulty: agentData.difficulty ?? selectedDifficulty
          }

          setCurrentQuestion(question)
          setSelectedAnswer('')
          setShowValidation(false)
          setValidation(null)
        } else {
          setError('Failed to load question. Please try again.')
        }
      } else {
        setError('Failed to connect to trivia host. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while loading the question.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const validateAnswer = async (answer: string) => {
    if (!currentQuestion) return

    setIsLoading(true)
    setError('')

    try {
      const message = JSON.stringify({
        mode: 'validate',
        question: currentQuestion.question,
        userAnswer: answer,
        correctAnswer: currentQuestion.correctAnswer,
        currentScore: score,
        currentStreak: streak
      })

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const agentData = result?.response?.result

        if (agentData) {
          const validationData: TriviaValidation = {
            isCorrect: agentData.isCorrect ?? false,
            explanation: agentData.explanation ?? 'No explanation available',
            score: agentData.score ?? score,
            streak: agentData.streak ?? 0,
            feedback: agentData.feedback ?? 'Thanks for playing!'
          }

          setValidation(validationData)
          setShowValidation(true)
          setScore(validationData.score)
          setStreak(validationData.streak)

          if (validationData.streak > bestStreak) {
            setBestStreak(validationData.streak)
          }
        }
      } else {
        setError('Failed to validate answer. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while validating your answer.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStartGame = () => {
    setGameState('playing')
    setScore(0)
    setStreak(0)
    setBestStreak(0)
    setQuestionCount(1)
    generateQuestion()
  }

  const handleAnswerSelect = (answer: string) => {
    if (showValidation || isLoading) return
    setSelectedAnswer(answer)
    validateAnswer(answer)
  }

  const handleNextQuestion = () => {
    setQuestionCount((prev) => prev + 1)
    generateQuestion()
  }

  const handleEndGame = () => {
    setGameState('gameOver')
  }

  const handlePlayAgain = () => {
    setGameState('welcome')
    setSelectedCategory('')
    setSelectedDifficulty('')
    setCurrentQuestion(null)
    setSelectedAnswer('')
    setValidation(null)
    setShowValidation(false)
    setError('')
  }

  const isNewHighScore = gameState === 'gameOver' && score === highScore && score > 0

  return (
    <>
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-md w-full">
          <Card className="bg-red-50 border-red-200 shadow-lg">
            <CardContent className="p-4 flex items-start gap-3">
              <FaTimesCircle className="text-red-500 text-xl flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-900">{error}</p>
              </div>
              <button
                onClick={() => setError('')}
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </CardContent>
          </Card>
        </div>
      )}

      {gameState === 'welcome' && (
        <WelcomeScreen
          selectedCategory={selectedCategory}
          selectedDifficulty={selectedDifficulty}
          highScore={highScore}
          onCategorySelect={setSelectedCategory}
          onDifficultySelect={setSelectedDifficulty}
          onStartGame={handleStartGame}
        />
      )}

      {gameState === 'playing' && (
        <GameScreen
          question={currentQuestion}
          selectedAnswer={selectedAnswer}
          validation={validation}
          score={score}
          streak={streak}
          questionCount={questionCount}
          isLoading={isLoading}
          showValidation={showValidation}
          onAnswerSelect={handleAnswerSelect}
          onNextQuestion={handleNextQuestion}
          onEndGame={handleEndGame}
        />
      )}

      {gameState === 'gameOver' && (
        <GameOverScreen
          finalScore={score}
          questionCount={questionCount}
          bestStreak={bestStreak}
          highScore={highScore}
          isNewHighScore={isNewHighScore}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </>
  )
}
