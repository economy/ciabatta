from typing import Literal
from app.models.game import OpeningName


OpeningLine = list[str]  # List of moves in UCI format


class OpeningTheory:
    """Opening theory knowledge base for Vienna Game and Caro-Kann"""
    
    def __init__(self):
        self.vienna_game_lines = self._build_vienna_game_lines()
        self.caro_kann_lines = self._build_caro_kann_lines()
    
    def _build_vienna_game_lines(self) -> list[OpeningLine]:
        """Vienna Game: 1.e4 e5 2.Nc3"""
        return [
            # Main line: Vienna Game
            ["e2e4", "e7e5", "b1c3"],  # 1.e4 e5 2.Nc3
            ["e2e4", "e7e5", "b1c3", "g8f6"],  # 2...Nf6
            ["e2e4", "e7e5", "b1c3", "g8f6", "f2f4"],  # 3.f4
            ["e2e4", "e7e5", "b1c3", "g8f6", "f2f4", "e5f4"],  # 3...exf4
            ["e2e4", "e7e5", "b1c3", "b8c6"],  # 2...Nc6
            ["e2e4", "e7e5", "b1c3", "b8c6", "f2f4"],  # 3.f4
            ["e2e4", "e7e5", "b1c3", "b8c6", "f2f4", "e5f4"],  # 3...exf4
            ["e2e4", "e7e5", "b1c3", "b8c6", "g1f3"],  # 3.Nf3
            ["e2e4", "e7e5", "b1c3", "b8c6", "g1f3", "g8f6"],  # 3...Nf6
            ["e2e4", "e7e5", "b1c3", "b8c6", "g1f3", "f8c5"],  # 3...Bc5
        ]
    
    def _build_caro_kann_lines(self) -> list[OpeningLine]:
        """Caro-Kann: 1.e4 c6 2.d4 d5"""
        return [
            # Main line: Caro-Kann
            ["e2e4", "c7c6", "d2d4", "d7d5"],  # 1.e4 c6 2.d4 d5
            ["e2e4", "c7c6", "d2d4", "d7d5", "e4d5"],  # 3.exd5
            ["e2e4", "c7c6", "d2d4", "d7d5", "e4d5", "c6d5"],  # 3...cxd5
            ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3"],  # 3.Nc3
            ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4"],  # 3...dxe4
            ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4", "c3e4"],  # 4.Nxe4
            ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4", "c3e4", "b8d7"],  # 4...Nd7
            ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4", "c3e4", "g8f6"],  # 4...Nf6
            ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4", "c3e4", "g8f6", "e4f6"],  # 5.Nxf6+
            ["e2e4", "c7c6", "d2d4", "d7d5", "b1c3", "d5e4", "c3e4", "g8f6", "e4f6", "e7f6"],  # 5...exf6
            ["e2e4", "c7c6", "d2d4", "d7d5", "e4e5"],  # 3.e5
            ["e2e4", "c7c6", "d2d4", "d7d5", "e4e5", "c8f5"],  # 3...Bf5
        ]
    
    def get_opening_lines(self, opening: OpeningName) -> list[OpeningLine]:
        """Get all theory lines for an opening"""
        if opening == "vienna_game":
            return self.vienna_game_lines
        elif opening == "caro_kann":
            return self.caro_kann_lines
        return []
    
    def is_theory_move(self, opening: OpeningName, move_history: list[str]) -> bool:
        """Check if the current move sequence matches any theory line"""
        lines = self.get_opening_lines(opening)
        
        for line in lines:
            if len(move_history) <= len(line):
                if move_history == line[:len(move_history)]:
                    return True
        return False
    
    def get_theory_context(self, opening: OpeningName, move_history: list[str]) -> str:
        """Get context about the current position in opening theory"""
        lines = self.get_opening_lines(opening)
        
        matching_lines = []
        for line in lines:
            if len(move_history) <= len(line):
                if move_history == line[:len(move_history)]:
                    matching_lines.append(line)
        
        if not matching_lines:
            return "This position is outside main opening theory."
        
        if len(matching_lines) == 1:
            next_moves = matching_lines[0][len(move_history):]
            if next_moves:
                return f"Main theory continuation: {', '.join(next_moves[:3])}"
        
        return "Multiple theory lines are possible from this position."


opening_theory = OpeningTheory()

