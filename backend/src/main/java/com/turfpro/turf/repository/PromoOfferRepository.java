package com.turfpro.turf.repository;

import com.turfpro.turf.model.PromoOffer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PromoOfferRepository extends JpaRepository<PromoOffer, Long> {
    Optional<PromoOffer> findByCodeIgnoreCase(String code);
    List<PromoOffer> findByActiveTrue();
}
