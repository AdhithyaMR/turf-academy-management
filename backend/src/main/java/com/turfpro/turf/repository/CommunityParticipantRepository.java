package com.turfpro.turf.repository;

import com.turfpro.turf.model.CommunityParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommunityParticipantRepository extends JpaRepository<CommunityParticipant, Long> {
    List<CommunityParticipant> findByBookingIdOrderByJoinedAtAsc(Long bookingId);
}
