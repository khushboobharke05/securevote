import VoterHeader from "@/components/Voter/voterHeader";
//import ActiveElection from "@/components/election/ActiveElection";
//import VoteHistory from "@/components/user/VoteHistory";
//import CandidateStats from "@/components/candidate/CandidateStats";
import { useSelector } from "react-redux";

function VoterDashboard() {
  const { isCandidate } = useSelector((state) => state.auth);

  return (
    <div>
      <VoterHeader />

      {/*<div className="p-6 space-y-6">
        <ActiveElection election={{ title: "National Election" }} />

        <VoteHistory history={[]} />

        {isCandidate && (
          <CandidateStats stats={{ total: 3, won: 1, lost: 2 }} />
        )}
      </div>*/}
    </div>
  );
}

export default VoterDashboard;