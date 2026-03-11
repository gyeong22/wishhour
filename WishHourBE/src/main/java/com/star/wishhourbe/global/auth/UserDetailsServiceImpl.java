package com.star.wishhourbe.global.auth;


import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

	private final UserRepository userRepository;

	// UsernameNotFoundException -> CustomException
	@Override
	public UserDetails loadUserByUsername(String email) throws CustomException {
		User user = userRepository.findByEmail(email)
			.orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

		return new UserDetailsImpl(user);
	}
}
