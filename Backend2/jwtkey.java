import java.security.SecureRandom;
import java.util.Base64;

public class JwtKeyGenerator {
    public static void main(String[] args) {
        byte[] bytes = new byte[32];              // 32 bytes = 256 bits
        new SecureRandom().nextBytes(bytes);      // cryptographically secure random
        System.out.println(Base64.getEncoder().encodeToString(bytes));
    }
}