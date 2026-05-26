package flashcards

import (
	"math"
	"time"
)

// Rating mirrors the 4-button UI: 0=Again, 1=Hard, 2=Good, 3=Easy.
type Rating int

const (
	RatingAgain Rating = 0
	RatingHard  Rating = 1
	RatingGood  Rating = 2
	RatingEasy  Rating = 3
)

// SM2Result holds the updated SRS state after a review.
type SM2Result struct {
	IntervalDays float64
	EaseFactor   float64
	Repetitions  int32
	DueAt        time.Time
}

// Calculate applies the SM-2 algorithm and returns the next SRS state.
//
// intervalDays — current interval (days)
// easeFactor   — current ease factor (min 1.3)
// repetitions  — number of successful reviews so far
// rating       — user's self-rating (0–3)
func Calculate(intervalDays, easeFactor float64, repetitions int32, rating Rating) SM2Result {
	// Clamp ease factor
	if easeFactor < 1.3 {
		easeFactor = 1.3
	}

	var nextInterval float64
	var nextEF float64
	var nextReps int32

	switch rating {
	case RatingAgain:
		// Reset: review again in ~10 minutes
		nextInterval = 10.0 / 1440.0 // 10 min in days
		nextEF = math.Max(1.3, easeFactor-0.20)
		nextReps = 0

	case RatingHard:
		if repetitions == 0 {
			nextInterval = 1
		} else {
			nextInterval = intervalDays * 1.2
		}
		nextEF = math.Max(1.3, easeFactor-0.15)
		nextReps = repetitions + 1

	case RatingGood:
		switch repetitions {
		case 0:
			nextInterval = 1
		case 1:
			nextInterval = 6
		default:
			nextInterval = intervalDays * easeFactor
		}
		nextEF = easeFactor // unchanged
		nextReps = repetitions + 1

	case RatingEasy:
		switch repetitions {
		case 0:
			nextInterval = 4
		case 1:
			nextInterval = 6
		default:
			nextInterval = intervalDays * easeFactor * 1.3
		}
		nextEF = math.Min(easeFactor+0.10, 3.0)
		nextReps = repetitions + 1
	}

	// Round interval to whole minutes for short intervals, whole days for longer ones
	due := time.Now().Add(time.Duration(nextInterval * float64(24*time.Hour)))

	return SM2Result{
		IntervalDays: nextInterval,
		EaseFactor:   nextEF,
		Repetitions:  nextReps,
		DueAt:        due,
	}
}

// NextIntervalLabel returns a human-readable label for the interval shown on the rating buttons.
func NextIntervalLabel(intervalDays, easeFactor float64, repetitions int32, rating Rating) string {
	r := Calculate(intervalDays, easeFactor, repetitions, rating)
	d := r.IntervalDays
	switch {
	case d < 1.0/24:
		mins := int(d * 24 * 60)
		if mins < 1 {
			mins = 1
		}
		return formatMinutes(mins)
	case d < 1:
		hours := int(d * 24)
		if hours < 1 {
			hours = 1
		}
		if hours == 1 {
			return "1 hr"
		}
		return formatInt(hours) + " hrs"
	case d < 7:
		days := int(math.Round(d))
		if days <= 1 {
			return "1 day"
		}
		return formatInt(days) + " days"
	default:
		weeks := int(math.Round(d / 7))
		if weeks <= 1 {
			return "1 wk"
		}
		return formatInt(weeks) + " wks"
	}
}

func formatMinutes(m int) string {
	if m == 1 {
		return "1 min"
	}
	return formatInt(m) + " min"
}

func formatInt(n int) string {
	// Simple int-to-string without importing strconv in the hot path
	if n == 0 {
		return "0"
	}
	result := ""
	for n > 0 {
		result = string(rune('0'+n%10)) + result
		n /= 10
	}
	return result
}
