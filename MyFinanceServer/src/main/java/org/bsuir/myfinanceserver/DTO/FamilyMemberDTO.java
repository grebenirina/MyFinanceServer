package org.bsuir.myfinanceserver.DTO;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class FamilyMemberDTO {
    private Integer id;
    private String login;
    private String firstName;
    private String lastName;
    private String role;
    
    @JsonProperty("head")
    private boolean head;
    
    public boolean isHead() {
        return head;
    }
    
    public void setHead(boolean head) {
        this.head = head;
    }
}

