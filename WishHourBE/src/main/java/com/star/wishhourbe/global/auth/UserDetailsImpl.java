package com.star.wishhourbe.global.auth;

import com.star.wishhourbe.user.entity.User;
import com.star.wishhourbe.user.entity.Status;
import com.star.wishhourbe.user.entity.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@RequiredArgsConstructor
public class UserDetailsImpl implements UserDetails {

	private final User user;

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
	}

	@Override
	public String getUsername() {
		return user.getEmail(); // 이메일을 아이디로 사용
	}

	@Override
	public String getPassword() {
		return user.getPassword();
	}

	@Override
	public boolean isAccountNonLocked() {
		return user.getStatus() == Status.ACTIVE;
	}

	public Long getUserId() {
		return user.getId();
	}

	public Role getRole() {
		return user.getRole();
	}

	// 원본 User 엔티티 접근 시 사용
	public User getUser() {
		return user;
	}

}
