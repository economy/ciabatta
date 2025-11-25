import google.generativeai as genai
from app.core.config import settings
from app.models.game import OpeningName


class GeminiCoach:
    """Gemini API integration for per-move coaching feedback"""
    
    def __init__(self):
        genai.configure(api_key=settings.gemini_api_key)
        self.model = genai.GenerativeModel('gemini-flash-lite-latest')
    
    def get_move_feedback(
        self,
        opening: OpeningName,
        fen: str,
        move: str,
        move_history: list[str],
        is_theory: bool,
        position_evaluation: float | None = None
    ) -> str:
        """
        Get coaching feedback for a move
        
        Args:
            opening: The opening being practiced
            fen: Current position FEN
            move: Move played in UCI format
            move_history: List of all moves played so far
            is_theory: Whether the move matches opening theory
            position_evaluation: Stockfish evaluation in centipawns
        
        Returns:
            Coaching feedback string
        """
        opening_name = "Vienna Game" if opening == "vienna_game" else "Caro-Kann Defense"
        
        eval_text = ""
        if position_evaluation is not None:
            eval_cp = position_evaluation / 100.0
            if eval_cp > 0.5:
                eval_text = f"The position is favorable for White (+{eval_cp:.1f} pawns)."
            elif eval_cp < -0.5:
                eval_text = f"The position is favorable for Black ({eval_cp:.1f} pawns)."
            else:
                eval_text = "The position is approximately equal."
        
        theory_status = "matches opening theory" if is_theory else "is outside main theory lines"
        
        move_history_text = " ".join(move_history) if move_history else "None"
        
        deviation_instruction = ""
        if not is_theory:
            deviation_instruction = " IMPORTANT: This move deviates from theory. Explain what the thematic opening move would have been and why it fits the opening's strategic goals. Then analyze why the played move differs and its implications."
        
        prompt = f"""Analyze this chess move in the context of the {opening_name}.

Position (FEN): {fen}
Move: {move}
Move sequence: {move_history_text}
Theory: {theory_status}
Evaluation: {eval_text if eval_text else "Not evaluated"}

Provide analytical feedback:
1. Move quality assessment relative to {opening_name} theory
2. Strategic purpose and tactical considerations
3. If deviation from theory: indicate the main line continuation and reasoning{deviation_instruction}
4. Opening principles and typical plans
5. Positional characteristics and imbalances

Format: Technical analysis only. No praise or encouragement. Under 200 words."""

        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Error generating feedback: {str(e)}"


gemini_coach = GeminiCoach()

