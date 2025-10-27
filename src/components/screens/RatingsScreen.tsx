import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Star } from '@phosphor-icons/react'
import { toast } from 'sonner'

export interface Rating {
  id: string
  userId: string
  userName: string
  date: string
  rating: number
  comment: string
}

interface RatingsScreenProps {
  entityId: string
  entityType: 'place' | 'poi'
  entityName: string
  currentRating?: number
  onBack: () => void
}

export default function RatingsScreen({ entityId, entityType, entityName, currentRating, onBack }: RatingsScreenProps) {
  const [userRating, setUserRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [user, setUser] = useKV<any>('currentUser', null)
  
  const storageKey = `ratings_${entityType}_${entityId}`
  const [ratings, setRatings] = useKV<Rating[]>(storageKey, [])

  const handleRatingClick = (rating: number) => {
    setUserRating(rating)
  }

  const [userRatings, setUserRatings] = useKV<Array<{
    entityId: string
    entityType: 'place' | 'poi'
    rating: number
    comment: string
    date: string
  }>>('userRatings', [])

  const handleSubmit = async () => {
    if (userRating === 0) {
      toast.error('Please select a rating')
      return
    }

    if (!user) {
      toast.error('You must be logged in to submit a rating')
      return
    }

    setIsSubmitting(true)

    const newRating: Rating = {
      id: `rating_${Date.now()}`,
      userId: user.email,
      userName: user.name || user.email,
      date: new Date().toISOString(),
      rating: userRating,
      comment: comment.trim()
    }

    setRatings((currentRatings = []) => {
      const existingIndex = currentRatings.findIndex(r => r.userId === user.email)
      if (existingIndex >= 0) {
        const updated = [...currentRatings]
        updated[existingIndex] = newRating
        return updated
      }
      return [newRating, ...currentRatings]
    })

    setUserRatings((currentUserRatings = []) => {
      const existingIndex = currentUserRatings.findIndex(
        r => r.entityId === entityId && r.entityType === entityType
      )
      
      const ratingEntry = {
        entityId,
        entityType,
        rating: userRating,
        comment: comment.trim(),
        date: new Date().toISOString()
      }

      if (existingIndex >= 0) {
        const updated = [...currentUserRatings]
        updated[existingIndex] = ratingEntry
        return updated
      }
      return [...currentUserRatings, ratingEntry]
    })

    toast.success('Rating submitted successfully!')
    
    setUserRating(0)
    setComment('')
    setIsSubmitting(false)
  }

  const userHasRated = ratings?.some(r => r.userId === user?.email)
  const userExistingRating = ratings?.find(r => r.userId === user?.email)

  useEffect(() => {
    if (userExistingRating) {
      setUserRating(userExistingRating.rating)
      setComment(userExistingRating.comment)
    }
  }, [userExistingRating])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

    if (diffInDays === 0) {
      return 'Today'
    } else if (diffInDays === 1) {
      return 'Yesterday'
    } else if (diffInDays < 7) {
      return `${diffInDays} days ago`
    } else if (diffInDays < 30) {
      const weeks = Math.floor(diffInDays / 7)
      return `${weeks} week${weeks > 1 ? 's' : ''} ago`
    } else if (diffInDays < 365) {
      const months = Math.floor(diffInDays / 30)
      return `${months} month${months > 1 ? 's' : ''} ago`
    } else {
      const years = Math.floor(diffInDays / 365)
      return `${years} year${years > 1 ? 's' : ''} ago`
    }
  }

  const averageRating = ratings && ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : currentRating?.toFixed(1) || 'No ratings'

  return (
    <div className="p-2 space-y-3 pb-16">
      {/* Header */}
      <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3">
        <div className="flex items-start gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8 mt-1">
            <ArrowLeft size={18} />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-base line-clamp-2 leading-tight">{entityName}</h1>
            <p className="text-xs text-muted-foreground mt-1">Rate & Review</p>
          </div>
        </div>
      </div>

      {/* Overall Rating Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Overall Rating</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <div className="flex flex-col items-center">
            <div className="text-3xl font-bold">{averageRating}</div>
            <div className="flex gap-0.5 mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={14}
                  className={
                    star <= (ratings && ratings.length > 0 
                      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
                      : currentRating || 0)
                      ? 'text-yellow-500 fill-yellow-500'
                      : 'text-gray-300'
                  }
                />
              ))}
            </div>
          </div>
          <div className="flex-1 text-sm text-muted-foreground">
            Based on {ratings?.length || 0} {ratings?.length === 1 ? 'review' : 'reviews'}
          </div>
        </CardContent>
      </Card>

      {/* Submit Rating Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {userHasRated ? 'Update Your Rating' : 'Submit Your Rating'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Star Rating Selector */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Your Rating</label>
            <div className="flex gap-2 items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingClick(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    size={32}
                    className={
                      star <= (hoveredRating || userRating)
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-gray-300'
                    }
                  />
                </button>
              ))}
              {userRating > 0 && (
                <span className="ml-2 text-sm text-muted-foreground">
                  {userRating} {userRating === 1 ? 'star' : 'stars'}
                </span>
              )}
            </div>
          </div>

          {/* Comment Field */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Your Review (Optional)</label>
            <Textarea
              placeholder="Share your experience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Submit Button */}
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || userRating === 0}
            className="w-full"
          >
            {isSubmitting ? 'Submitting...' : userHasRated ? 'Update Rating' : 'Submit Rating'}
          </Button>
        </CardContent>
      </Card>

      {/* Existing Reviews */}
      {ratings && ratings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reviews ({ratings.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {ratings.map((rating) => (
              <div key={rating.id} className="border-b border-border last:border-0 pb-4 last:pb-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{rating.userName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(rating.date)}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={
                          star <= rating.rating
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        }
                      />
                    ))}
                  </div>
                </div>
                {rating.comment && (
                  <p className="text-sm text-foreground">{rating.comment}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
