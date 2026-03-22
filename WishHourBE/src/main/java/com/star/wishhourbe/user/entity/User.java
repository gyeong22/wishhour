package com.star.wishhourbe.user.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User extends BaseEntity {

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "password")
    private String password;

    @Column(name = "nickname", length = 10)
    private String nickname;

    @Column(name = "role", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private Role role = Role.USER;

    @Column(name = "allow_anonymous_wish", nullable = false)
    private Boolean allowAnonymousWish = true;


    @Builder
    public User(String email, String password, String nickname, Role role, Boolean allowAnonymousWish) {
        this.email = email;
        this.password = password;
        this.nickname = nickname;
        this.role = (role != null) ? role : Role.USER;
        this.allowAnonymousWish = (allowAnonymousWish != null) ? allowAnonymousWish : true;
    }

    public void updateInfo(String nickname, Boolean allowAnonymousWish) {
        if (nickname != null) {
            this.nickname = nickname;
        }
        if (allowAnonymousWish != null) {
            this.allowAnonymousWish = allowAnonymousWish;
        }
    }

    public void updateNickname(String nickname) {
        this.nickname = nickname;
    }

    public void updateAllowAnonymousWish(Boolean allowAnonymousWish) {
        this.allowAnonymousWish = allowAnonymousWish;
    }

    public void updatePassword(String password) {
        this.password = password;
    }
}



