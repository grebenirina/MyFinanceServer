package org.bsuir.myfinanceserver.DTO;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
public class FamilyInfoDTO {
    private FamilyDTO family;
    private List<FamilyMemberDTO> members;
    
    @JsonProperty("isHead")
    private boolean head;
    
    public boolean isHead() {
        return head;
    }
    
    public void setHead(boolean head) {
        this.head = head;
    }
}

