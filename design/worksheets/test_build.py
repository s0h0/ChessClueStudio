import unittest
from copy import deepcopy
from build import answer_text, solution_board, DATA
from validate import validate_source

class WorksheetRegressionTests(unittest.TestCase):
    def test_diagonal_solution_follows_changed_start_candidate_and_symbol(self):
        task={'type':'diagonal-choice','board':{},'answer':''}
        task['board']['marks']=[{'square':'b2','shape':'ring'},{'square':'b6','shape':'triangle'},{'square':'e5','shape':'square'}]
        task['answer']='e5'
        self.assertEqual(answer_text(task),'Quadrat auf e5.')
        self.assertEqual(solution_board(task)['arrows'],[{'from':'b2','to':'e5','style':'solid'}])

    def test_line_answers_follow_reordered_canonical_paths(self):
        task={'type':'line-types','board':{'arrows':[{'from':'b2','to':'b7','style':'solid'},{'from':'c5','to':'g5','style':'dash'}]},'answer':['Linie','Reihe']}
        task['board']['arrows'].reverse();task['answer'].reverse()
        self.assertEqual(answer_text(task),'Gestrichelt: Reihe. Durchgezogen: Linie.')

    def test_source_rejects_wrong_endpoint_and_off_board_route(self):
        for steps,target in [(2,'e4'),(9,'e3')]:
            data=deepcopy(DATA);task=data['sheets'][1]['tasks'][0]
            task['path'][0]['steps']=steps;task['answer']=target
            with self.assertRaises(AssertionError):validate_source(data)

    def test_source_rejects_wrong_square_colour(self):
        data=deepcopy(DATA);data['sheets'][0]['tasks'][0]['answer'][0]='dunkel'
        with self.assertRaises(AssertionError):validate_source(data)

    def test_colouring_requires_whole_line_not_only_seed(self):
        data=deepcopy(DATA);task=data['sheets'][2]['tasks'][0];task['answer']=['c3']
        with self.assertRaises(AssertionError):validate_source(data)

    def test_colouring_solution_uses_exact_accepted_squares(self):
        task=DATA['sheets'][4]['tasks'][1]
        self.assertEqual(solution_board(task)['paint'],['a1','b2','c3','d4','e5','f6','g7','h8'])
        self.assertEqual(solution_board(task)['paintColor'],'violet')
        self.assertEqual(solution_board(DATA['sheets'][2]['tasks'][1])['paintColor'],'green')

if __name__=='__main__':unittest.main()
