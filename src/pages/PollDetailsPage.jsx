import { useParams } from 'react-router-dom';
import PollDetails from '../components/polls/PollDetails';

function PollDetailsPage() {
	const { pollId } = useParams();

	return (
		<>
			<PollDetails id={pollId} />
		</>
	);
}

export default PollDetailsPage;
